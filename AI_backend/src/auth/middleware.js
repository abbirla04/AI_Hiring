const { verifyToken } = require("./jwt");
const { HttpError } = require("../utils/asyncHandler");

function readBearer(req) {
  const header = req.headers.authorization || req.headers.Authorization;
  if (!header || typeof header !== "string") return null;
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
}

function requireAuth(roles = null) {
  const allowed = Array.isArray(roles) ? roles : roles ? [roles] : null;
  return (req, _res, next) => {
    const token = readBearer(req);
    if (!token) return next(new HttpError(401, "Missing or invalid Authorization header"));
    try {
      const decoded = verifyToken(token);
      req.user = { id: decoded.sub, role: decoded.role, email: decoded.email };
      if (allowed && !allowed.includes(req.user.role)) {
        return next(new HttpError(403, `Forbidden for role '${req.user.role}'`));
      }
      next();
    } catch {
      next(new HttpError(401, "Invalid or expired token"));
    }
  };
}

function optionalAuth(req, _res, next) {
  const token = readBearer(req);
  if (!token) return next();
  try {
    const decoded = verifyToken(token);
    req.user = { id: decoded.sub, role: decoded.role, email: decoded.email };
  } catch {
    /* swallow — optional */
  }
  next();
}

module.exports = { requireAuth, optionalAuth };
