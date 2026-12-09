const router = require('express').Router();
const requireAuth = require('../middleware/auth');
const { requireRole } = require('../middleware/auth');
const admin = require('../controllers/adminController');
router.use(requireAuth, requireRole('admin'));
router.get('/doctors', admin.listDoctors);
router.post('/doctors/:doctorId/review', admin.reviewDoctor);
module.exports = router;
