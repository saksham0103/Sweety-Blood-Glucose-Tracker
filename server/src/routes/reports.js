const router = require('express').Router();
const requireAuth = require('../middleware/auth');
const { daily, monthToDate, monthly } = require('../controllers/reportController');

router.use(requireAuth);

router.get('/daily', daily);
router.get('/month-to-date', monthToDate);
router.get('/monthly', monthly);

module.exports = router;
