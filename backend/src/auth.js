const TOKEN = process.env.ADMIN_TOKEN || '';

function authMiddleware(req, res, next) {
  if (!TOKEN) return next(); // no auth configured
  const header = req.headers.authorization;
  if (header === `Bearer ${TOKEN}`) return next();
  // Also accept query param for simple access
  if (req.query.token === TOKEN) return next();
  return res.status(401).json({ error: 'Unauthorized. Provide Bearer token or ?token= param.' });
}

module.exports = { authMiddleware };
