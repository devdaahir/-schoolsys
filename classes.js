const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const classController = require('../controllers/classController');

router.use(authenticateToken);

router.get('/', classController.getAllClasses);
router.get('/:id', classController.getClassById);
router.post('/', classController.createClass);
router.put('/:id', classController.updateClass);
router.delete('/:id', classController.deleteClass);

module.exports = router;