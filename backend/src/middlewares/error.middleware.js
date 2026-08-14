const logger = require('../utils/logger.util');
const { error } = require('../utils/response.util');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  logger.error(err);
  return error(res, {
    statusCode: err.statusCode || 500,
    message: err.message || 'Erreur serveur inattendue.',
  });
}

function notFoundHandler(req, res) {
  return error(res, { statusCode: 404, message: `Route non trouvée : ${req.originalUrl}` });
}

module.exports = { errorHandler, notFoundHandler };
