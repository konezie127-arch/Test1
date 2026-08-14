const { validationResult } = require('express-validator');
const { error } = require('../utils/response.util');

/**
 * À placer après un tableau de règles express-validator dans une route.
 * Renvoie une 422 avec le détail des champs invalides si besoin.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return error(res, {
      statusCode: 422,
      message: 'Données invalides.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
}

module.exports = { validate };
