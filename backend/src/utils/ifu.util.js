/**
 * Format validé avec l'utilisateur : IFU = uniquement des chiffres,
 * entre 7 et 15 caractères (format souple pour couvrir les variations
 * observées en pratique au Burkina Faso).
 */
const IFU_REGEX = /^\d{7,15}$/;

function isValidIfu(ifu) {
  return typeof ifu === 'string' && IFU_REGEX.test(ifu);
}

module.exports = { isValidIfu, IFU_REGEX };
