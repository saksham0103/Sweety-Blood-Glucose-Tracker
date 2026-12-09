
const router = require('express').Router();

const requireAuth = require('../middleware/auth');

const {
  register,
  registerDoctor,
  login,
  me,
} = require('../controllers/authController');

router.post('/register', register);
router.post('/register-doctor', registerDoctor);

// Role-specific login endpoints
router.post('/login/:role', login);

router.get('/me', requireAuth, me);

module.exports = router;
