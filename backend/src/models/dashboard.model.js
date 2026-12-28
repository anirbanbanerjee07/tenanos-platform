const { query } = require('../config/db');

async function getStatistics(tenantId) {
  const [[projects]] = await query(
    `SELECT
       COUNT(*) AS total_projects,
       COALESCE(SUM(status = 'active'), 0) AS active_projects,
       COALESCE(SUM(status = 'completed'), 0) AS completed_projects
     FROM projects
     WHERE tenant_id = ?`,
    [tenantId]
  );

  const [[tasks]] = await query(
    `SELECT
       COUNT(*) AS total_tasks,
       COALESCE(SUM(status = 'todo'), 0) AS todo_tasks,
       COALESCE(SUM(status = 'in_progress'), 0) AS in_progress_tasks,
       COALESCE(SUM(status = 'review'), 0) AS review_tasks,
       COALESCE(SUM(status = 'completed'), 0) AS completed_tasks
     FROM tasks
     WHERE tenant_id = ?`,
    [tenantId]
  );

  return { ...projects, ...tasks };
}

async function getRecentProjects(tenantId) {
  const [rows] = await query(
    `SELECT id, name, status, due_date, created_at
     FROM projects
     WHERE tenant_id = ?
     ORDER BY created_at DESC
     LIMIT 5`,
    [tenantId]
  );

  return rows;
}

async function getRecentActivity(tenantId) {
  const [rows] = await query(
    `SELECT * FROM (
       SELECT
         'project' AS type,
         id AS item_id,
         name AS title,
         status,
         created_at
       FROM projects
       WHERE tenant_id = ?

       UNION ALL

       SELECT
         'task' AS type,
         id AS item_id,
         title,
         status,
         created_at
       FROM tasks
       WHERE tenant_id = ?
     ) AS activity
     ORDER BY created_at DESC
     LIMIT 8`,
    [tenantId, tenantId]
  );

  return rows;
}

module.exports = {
  getStatistics,
  getRecentProjects,
  getRecentActivity,
};