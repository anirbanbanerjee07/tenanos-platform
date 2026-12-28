
const orgModel = require('../models/org.model');
const { success, created, notFound, badRequest } = require('../utils/response');

function conflict(res, message) {
  return res.status(409).json({
    success: false,
    error: message,
    code: 'CONFLICT',
  });
}

async function getOrganization(req, res, next) {
  try {
    const organization = await orgModel.findById(
      req.orgMember.organizationId
    );

    if (!organization) {
      return notFound(res, 'Organization not found');
    }

    return success(res, organization, 'Organization retrieved successfully');
  } catch (err) {
    next(err);
  }
}

async function getMembers(req, res, next) {
  try {
    const members = await orgModel.listMembers(
      req.orgMember.organizationId
    );

    return success(res, members, 'Team members retrieved successfully');
  } catch (err) {
    next(err);
  }
}

async function addMember(req, res, next) {
  try {
    const { email, role = 'member' } = req.body;

    if (!email || !['member', 'viewer'].includes(role)) {
      return badRequest(res, 'Valid email and role are required');
    }

    const orgId = req.orgMember.organizationId;

    const existing = await orgModel.findUserMembership(email, orgId);

    if (existing) {
      return conflict(res, 'User is already a member');
    }

    const member = await orgModel.addMember(orgId, email, role);

    if (!member) {
      return notFound(res, 'No registered user found with this email');
    }

    return created(res, member, 'Team member added successfully');
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return conflict(res, 'User is already a member');
    }

    next(err);
  }
}

module.exports = { getOrganization, getMembers, addMember };
