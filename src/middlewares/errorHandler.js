const logger = require('../config/logger');

module.exports = (err, req, res, next) => {
    logger.error('UnhandledError', { message: err.message, stack: err.stack });
    if (req.accepts('html')) {
        res.status(500).send(`<h1>Something went wrong</h1><p>${err.message}</p>`);
    } else {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
