const jwt = require('jsonwebtoken');
const env = require('../config/env');

/**
 * Le payload du JWT contient : uid, roles (tableau), activeRole.
 * Choix : token unique longue durée (7 jours par défaut), pas de refresh token
 * pour cette phase. On pourra ajouter un refresh token plus tard si besoin
 * (ex: pour permettre une révocation plus fine).
 */
function signToken(user) {
  return jwt.sign(
    {
      uid: user.id,
      roles: user.roles,
      activeRole: user.activeRole,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

function verifyToken(token) {
  return jwt.verify(token, env.jwt.secret);
}

module.exports = { signToken, verifyToken };
