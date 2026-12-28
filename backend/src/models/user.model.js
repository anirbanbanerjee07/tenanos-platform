
const { query } = require('../config/db');

const SAFE_USER_FIELDS = `
  id, name, email, avatar_url, is_verified, created_at, updated_at
`;

async function createUser({ name, email, passwordHash }) {
  const [result] = await query(
    `INSERT INTO users (name, email, password_hash)
     VALUES (?, ?, ?)`,
    [name, email, passwordHash]
  );

  return findUserById(result.insertId);
}

async function findUserByEmail(email) {
  const [rows] = await query(
    `SELECT id, name, email, password_hash, avatar_url,
            is_verified, created_at, updated_at
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [email]
  );

  return rows[0] || null;
}

async function findUserById(id) {
  const [rows] = await query(
    `SELECT ${SAFE_USER_FIELDS}
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [id]
  );

  return rows[0] || null;
}

async function updateUser(id, fields) {
  const allowed = ['name', 'email', 'avatar_url', 'is_verified'];
  const entries = Object.entries(fields)
    .filter(([key]) => allowed.includes(key));

  if (entries.length === 0) {
    return findUserById(id);
  }

  const setClauses = entries.map(([key]) => `${key} = ?`);
  const values = entries.map(([, value]) => value);

  await query(
    `UPDATE users
     SET ${setClauses.join(', ')}
     WHERE id = ?`,
    [...values, id]
  );

  return findUserById(id);
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  updateUser,
};
