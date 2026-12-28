
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { query, getClient } = require('../config/db');
const env = require('../config/env');
const userModel = require('../models/user.model');
const tokenModel = require('../models/token.model');
const {
  unauthorized,
  notFound,
  conflict,
} = require('../utils/AppError');

const ACCESS_TOKEN_TTL = env.JWT_EXPIRES_IN || '15m';
const REFRESH_TOKEN_TTL = 30 * 24 * 60 * 60 * 1000;

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function toSessionUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar_url: user.avatar_url,
    is_verified: user.is_verified,
  };
}

function toSessionTenant(tenant, role) {
  return {
    id: tenant.id,
    name: tenant.name,
    slug: tenant.slug,
    role,
  };
}

async function issueTokens(userId, tenantId, role) {
  const accessToken = jwt.sign(
    { userId, tenantId, role },
    env.JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_TTL }
  );

  const refreshToken = crypto.randomBytes(48).toString('hex');

  await tokenModel.createRefreshToken({
    userId,
    tenantId,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL),
  });

  return { accessToken, refreshToken };
}

async function signup({ name, email, password, orgName }) {
  const existingUser = await userModel.findUserByEmail(email);

  if (existingUser) {
    throw conflict('Email is already registered', 'EMAIL_EXISTS');
  }

  const connection = await getClient();

  try {
    await connection.beginTransaction();

    const passwordHash = await bcrypt.hash(password, 10);

    const [userResult] = await connection.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES (?, ?, ?)`,
      [name, email, passwordHash]
    );

    const userId = userResult.insertId;

    const baseSlug = orgName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'organization';

    const slug = `${baseSlug}-${crypto.randomBytes(4).toString('hex')}`;

    const [tenantResult] = await connection.query(
      `INSERT INTO tenants (name, slug)
       VALUES (?, ?)`,
      [orgName, slug]
    );

    const tenantId = tenantResult.insertId;

    await connection.query(
      `INSERT INTO tenant_members (tenant_id, user_id, role)
       VALUES (?, ?, 'admin')`,
      [tenantId, userId]
    );

    await connection.commit();

    const user = await userModel.findUserById(userId);
    const organization = {
      id: tenantId,
      name: orgName,
      slug,
      role: 'admin',
    };

    const tokens = await issueTokens(userId, tenantId, 'admin');

    return {
      user: toSessionUser(user),
      organization,
      ...tokens,
    };
  } catch (err) {
    await connection.rollback();

    if (err.code === 'ER_DUP_ENTRY') {
      throw conflict('Email or organization already exists', 'DUPLICATE_ENTRY');
    }

    throw err;
  } finally {
    connection.release();
  }
}

async function login({ email, password }) {
  const user = await userModel.findUserByEmail(email);

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw unauthorized('Invalid credentials', 'INVALID_CREDENTIALS');
  }

  const [memberships] = await query(
    `SELECT t.id, t.name, t.slug, tm.role
     FROM tenant_members tm
     JOIN tenants t ON t.id = tm.tenant_id
     WHERE tm.user_id = ?
     ORDER BY tm.id DESC
     LIMIT 1`,
    [user.id]
  );

  const tenant = memberships[0];

  if (!tenant) {
    throw notFound('No tenant found for user', 'NO_TENANT');
  }

  const tokens = await issueTokens(user.id, tenant.id, tenant.role);

  return {
    user: toSessionUser(user),
    organization: toSessionTenant(tenant, tenant.role),
    ...tokens,
  };
}

async function refresh({ refreshToken }) {
  const tokenHash = hashToken(refreshToken);
  const storedToken = await tokenModel.findTokenByHash(tokenHash);

  if (
    !storedToken ||
    storedToken.revoked_at ||
    new Date(storedToken.expires_at) <= new Date()
  ) {
    throw unauthorized('Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
  }

  const membership = await require('../models/org.model').findMembership(
    storedToken.user_id,
    storedToken.tenant_id
  );

  if (!membership) {
    await tokenModel.revokeTokenById(storedToken.id);
    throw unauthorized('Organization membership no longer exists', 'INVALID_MEMBERSHIP');
  }

  const user = await userModel.findUserById(storedToken.user_id);

  if (!user) {
    await tokenModel.revokeTokenById(storedToken.id);
    throw unauthorized('User no longer exists', 'INVALID_USER');
  }

  await tokenModel.revokeTokenById(storedToken.id);

  const tokens = await issueTokens(
    storedToken.user_id,
    storedToken.tenant_id,
    membership.role
  );

  return {
    user: toSessionUser(user),
    ...tokens,
  };
}

async function logout({ refreshToken }) {
  if (!refreshToken) return;

  const storedToken = await tokenModel.findTokenByHash(
    hashToken(refreshToken)
  );

  if (storedToken && !storedToken.revoked_at) {
    await tokenModel.revokeTokenById(storedToken.id);
  }
}

async function getMe(userId) {
  const user = await userModel.findUserById(userId);

  if (!user) {
    throw notFound('User not found', 'USER_NOT_FOUND');
  }

  const [memberships] = await query(
    `SELECT t.id, t.name, t.slug, tm.role
     FROM tenant_members tm
     JOIN tenants t ON t.id = tm.tenant_id
     WHERE tm.user_id = ?
     ORDER BY tm.joined_at ASC`,
    [userId]
  );

  return {
    user: toSessionUser(user),
    organizations: memberships,
  };
}

module.exports = {
  signup,
  login,
  refresh,
  logout,
  getMe,
};
