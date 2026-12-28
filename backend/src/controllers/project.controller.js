
const projectService = require('../services/project.service');
const { success, created } = require('../utils/response');

async function getProjects(req, res, next) {
  try {
    const projects = await projectService.getProjects(
      req.orgMember.organizationId
    );

    return success(res, projects, 'Projects retrieved successfully');
  } catch (err) {
    next(err);
  }
}

async function getProject(req, res, next) {
  try {
    const project = await projectService.getProject(
      req.params.projectId,
      req.orgMember.organizationId
    );

    return success(res, project, 'Project retrieved successfully');
  } catch (err) {
    next(err);
  }
}

async function createProject(req, res, next) {
  try {
    const project = await projectService.createProject({
      tenantId: req.orgMember.organizationId,
      createdBy: req.user.userId,
      name: req.body.name,
      description: req.body.description,
      status: req.body.status,
      startDate: req.body.start_date,
      dueDate: req.body.due_date,
    });

    return created(res, project, 'Project created successfully');
  } catch (err) {
    next(err);
  }
}

async function updateProject(req, res, next) {
  try {
    const project = await projectService.updateProject(
      req.params.projectId,
      req.orgMember.organizationId,
      req.body
    );

    return success(res, project, 'Project updated successfully');
  } catch (err) {
    next(err);
  }
}

async function deleteProject(req, res, next) {
  try {
    const result = await projectService.deleteProject(
      req.params.projectId,
      req.orgMember.organizationId
    );

    return success(res, result, 'Project deleted successfully');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
};
