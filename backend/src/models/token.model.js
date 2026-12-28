
const { query } = require('../config/db');

async function createRefreshToken({ userId, tenantId, tokenHash, expiresAt }) {
  const [result] = await query(
    `INSERT INTO refresh_tokens (user_id, tenant_id, token_hash, expires_at)
     VALUES (?, ?, ?, ?)`,
    [userId, tenantId, tokenHash, expiresAt]
  );

  return {
    id: result.insertId,
    user_id: userId,
    tenant_id: tenantId,
    expires_at: expiresAt,
  };
}

async function findTokenByHash(tokenHash) {
  const [rows] = await query(
    `SELECT id, user_id, tenant_id, token_hash,
            expires_at, revoked_at, created_at
     FROM refresh_tokens
     WHERE token_hash = ?
     LIMIT 1`,
    [tokenHash]
  );

  return rows[0] || null;
}

async function revokeTokenById(id) {
  await query(
    `UPDATE refresh_tokens
     SET revoked_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [id]
  );
}

async function revokeAllUserTokens(userId) {
  await query(
    `UPDATE refresh_tokens
     SET revoked_at = CURRENT_TIMESTAMP
     WHERE user_id = ? AND revoked_at IS NULL`,
    [userId]
  );
}

module.exports = {
  createRefreshToken,
  findTokenByHash,
  revokeTokenById,
  revokeAllUserTokens,
};
