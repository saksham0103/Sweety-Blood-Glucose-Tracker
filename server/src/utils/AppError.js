/** An error we expect (bad input, not found...). The error handler turns it into a JSON response. */
class AppError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors; // optional: { fieldName: 'message' }
  }
}

module.exports = AppError;
