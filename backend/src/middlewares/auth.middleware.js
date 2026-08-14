const { verifyToken } = require('../utils/jwt.util');
const { error } = require('../utils/response.util');

/**
 * Protège une route : exige un header Authorization: Bearer <token>.
 * Attache req.user = { uid, roles, activeRole } si le token est valide.
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return error(res, { statusCode: 401, message: 'Authentification requise.' });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    return next();
  } catch (err) {
    return error(res, { statusCode: 401, message: 'Token invalide ou expiré.' });
  }
}

/**
 * Autorise seulement si le rôle actif de l'utilisateur fait partie de `roles`.
 * Usage : router.get('/x', requireAuth, requireRole('entreprise'), handler)
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.activeRole)) {
      return error(res, {
        statusCode: 403,
        message: `Accès réservé aux rôles : ${roles.join(', ')}.`,
      });
    }
    return next();
  };
}

module.exports = { requireAuth, requireRole };
