/**
 * Formats de réponse uniformes pour toute l'API.
 * Choix : { success, message, data } pour le succès,
 *         { success, message, errors } pour les erreurs.
 * Ça simplifie énormément le travail du frontend (mobile/web) qui consomme l'API.
 */

function success(res, { statusCode = 200, message = 'OK', data = null } = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

function error(res, { statusCode = 500, message = 'Erreur serveur', errors = null } = {}) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

module.exports = { success, error };
