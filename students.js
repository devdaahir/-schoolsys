const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const studentController = require('../controllers/studentController');

// All student routes require authentication
router.use(authenticateToken);

router.get('/', studentController.getAllStudents);
router.get('/:id', studentController.getStudentById);
router.post('/', studentController.createStudent);
router.put('/:id', studentController.updateStudent);
router.delete('/:id', studentController.deleteStudent);

module.exports = router;