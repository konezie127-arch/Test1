const app = require('./app');
const env = require('./config/env');
const logger = require('./utils/logger.util');

app.listen(env.port, () => {
  logger.info(`SYMPACT backend démarré sur http://localhost:${env.port}`);
  logger.info(`Environnement : ${env.nodeEnv}`);
});
