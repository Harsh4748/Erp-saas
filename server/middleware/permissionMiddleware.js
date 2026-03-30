const Role = require("../models/Role");

const checkPermission = (action) => {
  return async (req, res, next) => {
    try {
      const { moduleId } = req.body;

      if (!moduleId) {
        return res.status(400).json({ message: "Module ID required" });
      }

      const role = await Role.findOne({
        tenantId: req.tenantId,
        name: req.user.role
      });

      if (!role) {
        return res.status(403).json({ message: "Role not found" });
      }

      // Admin shortcut
      if (req.user.role === "admin") {
        return next();
      }

      const permission = role.permissions.find(
        perm => perm.moduleId.toString() === moduleId
      );

      if (!permission || !permission.actions.includes(action)) {
        return res.status(403).json({ message: "Access denied" });
      }

      next();

    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };
};

module.exports = checkPermission;