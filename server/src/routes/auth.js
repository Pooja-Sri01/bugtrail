const router = require('express').Router();
const validate = require('../middleware/validate');
const requireAuth = require('../middleware/auth');
const schemas = require('../validators/schemas');
const ctrl = require('../controllers/authController');

router.post('/register', validate(schemas.register), ctrl.register);
router.post('/login', validate(schemas.login), ctrl.login);
router.get('/me', requireAuth, ctrl.me);

module.exports = router;
