const logger = require('./logger.util');

/**
 * Envoi de SMS. Simulation (validé avec l'utilisateur) : affichage en
 * terminal, comme l'OTP et les codes de paiement.
 *
 * Point d'intégration future isolé : le jour où de vrais identifiants
 * Twilio seront fournis (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN,
 * TWILIO_FROM_NUMBER dans .env), il suffira de remplacer le corps de cette
 * fonction par un appel au client Twilio (`twilio(accountSid, authToken)
 * .messages.create({ to: phone, from: TWILIO_FROM_NUMBER, body: message })`)
 * sans toucher au code des contrôleurs qui l'utilisent.
 */
async function sendSms(phone, message) {
  logger.info('\n========== SMS SIMULÉ (SYMPACT) ==========');
  logger.info(`Destinataire : ${phone}`);
  logger.info(`Message      : ${message}`);
  logger.info('============================================\n');

  return { simulated: true, phone, message, sentAt: new Date() };
}

module.exports = { sendSms };
