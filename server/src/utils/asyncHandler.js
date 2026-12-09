/** Lets route handlers be `async` and sends any thrown error to the error handler. */
module.exports = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
