const router = require('express').Router();
const validate = require('../middleware/validate');
const requireAuth = require('../middleware/auth');
const schemas = require('../validators/schemas');
const ctrl = require('../controllers/issueController');

router.use(requireAuth);

router.get('/', validate(schemas.listQuery, 'query'), ctrl.list);
router.get('/stats', ctrl.stats); // must stay above '/:id'
router.post('/', validate(schemas.createIssue), ctrl.create);

router.get('/:id', validate(schemas.idParam, 'params'), ctrl.getOne);
router.patch('/:id', validate(schemas.idParam, 'params'), validate(schemas.updateIssue), ctrl.update);
router.patch('/:id/status', validate(schemas.idParam, 'params'), validate(schemas.updateStatus), ctrl.updateStatus);
router.delete('/:id', validate(schemas.idParam, 'params'), ctrl.remove);

module.exports = router;
