const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const teacherController = require('../controllers/teacherController');

router.use(authenticateToken);

router.get('/', teacherController.getAllTeachers);
router.get('/:id', teacherController.getTeacherById);
router.post('/', teacherController.createTeacher);
router.put('/:id', teacherController.updateTeacher);
router.delete('/:id', teacherController.deleteTeacher);

module.exports = router;