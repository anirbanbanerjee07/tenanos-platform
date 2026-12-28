const taskModel = require('../models/task.model');
const projectModel = require('../models/project.model');

function createError(message, statusCode, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

async function validateProject(projectId, tenantId) {
  const project = await projectModel.findById(projectId, tenantId);

  if (!project) {
    throw createError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }
}

async function validateAssignee(assignedTo, tenantId) {
  if (assignedTo == null) return;

  const isMember = await taskModel.isOrganizationMember(
    assignedTo,
    tenantId
  );

  if (!isMember) {
    throw createError(
      'Assignee must belong to this organization',
      400,
      'INVALID_ASSIGNEE'
    );
  }
}

async function getTasks(projectId, tenantId) {
  await validateProject(projectId, tenantId);
  return taskModel.findAll(projectId, tenantId);
}

async function getTask(taskId, projectId, tenantId) {
  const task = await taskModel.findById(taskId, projectId, tenantId);

  if (!task) {
    throw createError('Task not found', 404, 'TASK_NOT_FOUND');
  }

  return task;
}

async function createTask(data) {
  await validateProject(data.projectId, data.tenantId);
  await validateAssignee(data.assignedTo, data.tenantId);

  return taskModel.create({
    ...data,
    description: data.description ?? null,
    status: data.status || 'todo',
    priority: data.priority || 'medium',
    assignedTo: data.assignedTo ?? null,
    dueDate: data.dueDate ?? null,
  });
}

async function updateTask(taskId, projectId, tenantId, data) {
  const existing = await getTask(taskId, projectId, tenantId);

  if (Object.prototype.hasOwnProperty.call(data, 'assigned_to')) {
    await validateAssignee(data.assigned_to, tenantId);
  }

  return taskModel.update(taskId, projectId, tenantId, data);
}

async function deleteTask(taskId, projectId, tenantId) {
  const existing = await getTask(taskId, projectId, tenantId);

  await taskModel.remove(existing.id, projectId, tenantId);

  return { id: existing.id };
}

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
};