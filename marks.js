const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const markController = require('../controllers/markController');

router.use(authenticateToken);

router.post('/', markController.addMarks);
router.get('/student/:student_id', markController.getStudentMarks);
router.put('/:id', markController.updateMarks);
router.get('/class/:class_id/:exam_type', markController.getClassPerformance);

module.exports = router;