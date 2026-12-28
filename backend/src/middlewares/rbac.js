
const orgModel = require('../models/org.model');

async function loadOrgMembership(req, res, next) {
  const orgId = req.params.orgId || req.user.tenantId;

  if (!orgId || String(orgId) !== String(req.user.tenantId)) {
    return res.status(403).json({
      success: false,
      error: 'Invalid organization access',
      code: 'ORG_ACCESS_DENIED',
    });
  }

  try {
    const membership = await orgModel.findMembership(
      req.user.userId,
      orgId
    );

    if (!membership) {
      return res.status(403).json({
        success: false,
        error: 'You are not a member of this organization',
        code: 'NOT_ORG_MEMBER',
      });
    }

    req.orgMember = {
      userId: membership.user_id,
      organizationId: membership.organization_id,
      role: membership.role,
    };

    next();
  } catch (err) {
    next(err);
  }
}

function requireOrgRole(...roles) {
  return (req, res, next) => {
    if (!req.orgMember) {
      return res.status(500).json({
        success: false,
        error: 'loadOrgMembership must run first',
        code: 'MIDDLEWARE_ORDER',
      });
    }

    if (!roles.includes(req.orgMember.role)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient organization permissions',
        code: 'FORBIDDEN',
      });
    }

    next();
  };
}

module.exports = { loadOrgMembership, requireOrgRole };
