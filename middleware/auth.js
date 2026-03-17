// Simple middleware that pulls the JWT from the Authorization header
// and attaches it to req.token so route handlers can use it
function extractToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }
  req.token = authHeader.split(" ")[1];
  next();
}

module.exports = extractToken;
