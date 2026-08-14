/**
 * Format accepté (décision validée) : uniquement +226 suivi de 8 chiffres.
 * Exemple valide : +22670123456
 */
const BF_PHONE_REGEX = /^\+226[0-9]{8}$/;

function isValidBfPhone(phone) {
  return typeof phone === 'string' && BF_PHONE_REGEX.test(phone);
}

module.exports = { isValidBfPhone, BF_PHONE_REGEX };
