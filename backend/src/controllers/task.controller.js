const taskService = require('../services/task.service');
const { success, created } = require('../utils/response');

async function getTasks(req, res, next) {
  try {
    const tasks = await taskService.getTasks(
      req.params.projectId,
      req.orgMember.organizationId
    );

    return success(res, tasks, 'Tasks retrieved successfully');
  } catch (err) {
    next(err);
  }
}

async function getTask(req, res, next) {
  try {
    const task = await taskService.getTask(
      req.params.taskId,
      req.params.projectId,
      req.orgMember.organizationId
    );

    return success(res, task, 'Task retrieved successfully');
  } catch (err) {
    next(err);
  }
}

async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask({
      tenantId: req.orgMember.organizationId,
      projectId: req.params.projectId,
      createdBy: req.user.userId,
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
      priority: req.body.priority,
      assignedTo: req.body.assigned_to,
      dueDate: req.body.due_date,
    });

    return created(res, task, 'Task created successfully');
  } catch (err) {
    next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    const task = await taskService.updateTask(
      req.params.taskId,
      req.params.projectId,
      req.orgMember.organizationId,
      req.body
    );

    return success(res, task, 'Task updated successfully');
  } catch (err) {
    next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const result = await taskService.deleteTask(
      req.params.taskId,
      req.params.projectId,
      req.orgMember.organizationId
    );

    return success(res, result, 'Task deleted successfully');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
};