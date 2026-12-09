const router = require('express').Router();
const requireAuth = require('../middleware/auth');
const { list, create, update, remove } = require('../controllers/readingController');

router.use(requireAuth); // every reading route needs a logged-in user

router.get('/', list);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
