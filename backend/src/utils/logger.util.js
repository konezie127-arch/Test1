/**
 * Logger minimal. En Phase 3 (Cybersécurité), on pourra étendre ceci
 * pour écrire aussi dans une collection Firestore "logs".
 */
const info = (...args) => console.log('[INFO]', ...args);
const warn = (...args) => console.warn('[WARN]', ...args);
const errorLog = (...args) => console.error('[ERROR]', ...args);

/**
 * Affiche l'OTP simulé de façon bien visible dans le terminal.
 * Sera remplacé en Phase 7 par un vrai envoi SMS via Twilio.
 */
const logOtp = (phone, code, purpose) => {
  console.log('\n========== OTP SIMULÉ (SYMPACT) ==========');
  console.log(`Téléphone : ${phone}`);
  console.log(`Code      : ${code}`);
  console.log(`Objet     : ${purpose}`);
  console.log('============================================\n');
};

module.exports = { info, warn, error: errorLog, logOtp };
