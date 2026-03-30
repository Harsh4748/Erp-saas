const tenantMiddleware = (req, res, next) => {
  if (!req.user || !req.user.tenantId) {
    return res.status(403).json({ message: "Tenant not found" });
  }

  req.tenantId = req.user.tenantId;
  next();
};

module.exports = tenantMiddleware;
