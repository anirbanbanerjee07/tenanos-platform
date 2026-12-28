
const projectModel = require('../models/project.model');

function createError(message, statusCode, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

function validateDateRange(startDate, dueDate) {
  if (startDate && dueDate && dueDate < startDate) {
    throw createError(
      'Due date cannot be earlier than start date',
      400,
      'INVALID_DATE_RANGE'
    );
  }
}

async function getProjects(tenantId) {
  return projectModel.findAll(tenantId);
}

async function getProject(projectId, tenantId) {
  const project = await projectModel.findById(projectId, tenantId);

  if (!project) {
    throw createError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }

  return project;
}

async function createProject(data) {
  validateDateRange(data.startDate, data.dueDate);

  return projectModel.create({
    ...data,
    description: data.description ?? null,
    status: data.status || 'planning',
    startDate: data.startDate ?? null,
    dueDate: data.dueDate ?? null,
  });
}

async function updateProject(projectId, tenantId, data) {
  const existing = await getProject(projectId, tenantId);

  const startDate = Object.prototype.hasOwnProperty.call(data, 'start_date')
    ? data.start_date
    : existing.start_date;

  const dueDate = Object.prototype.hasOwnProperty.call(data, 'due_date')
    ? data.due_date
    : existing.due_date;

  validateDateRange(startDate, dueDate);

  const updated = await projectModel.update(projectId, tenantId, data);

  return updated;
}

async function deleteProject(projectId, tenantId) {
  const existing = await getProject(projectId, tenantId);

  await projectModel.remove(existing.id, tenantId);

  return { id: existing.id };
}

module.exports = {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
};
