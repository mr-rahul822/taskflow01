const Project = require('../models/Project');

// Check if the user has the required role in the project
// Usage: checkProjectRole('admin', 'manager') — allows admin or manager
const checkProjectRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const projectId = req.params.id || req.params.projectId || req.body.project;

      if (!projectId) {
        return res.status(400).json({
          success: false,
          message: 'Project ID is required',
        });
      }

      const project = await Project.findById(projectId);

      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Project not found',
        });
      }

      // Owner always has full access
      if (project.owner.toString() === req.user._id.toString()) {
        req.project = project;
        return next();
      }

      // Check membership and role
      const membership = project.members.find(
        (m) => m.user.toString() === req.user._id.toString()
      );

      if (!membership) {
        return res.status(403).json({
          success: false,
          message: 'You are not a member of this project',
        });
      }

      if (allowedRoles.length > 0 && !allowedRoles.includes(membership.role)) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to perform this action',
        });
      }

      req.project = project;
      req.memberRole = membership.role;
      next();
    } catch (err) {
      next(err);
    }
  };
};

// Check if user is a member of the project (any role)
const isProjectMember = async (req, res, next) => {
  try {
    const projectId = req.params.id || req.params.projectId;

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: 'Project ID is required',
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );

    if (!isOwner && !isMember) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this project',
      });
    }

    req.project = project;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { checkProjectRole, isProjectMember };
