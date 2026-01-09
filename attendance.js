const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const attendanceController = require('../controllers/attendanceController');

router.use(authenticateToken);

router.post('/mark', attendanceController.markAttendance);
router.get('/date/:class_id/:date', attendanceController.getAttendanceByDate);
router.get('/student/:student_id', attendanceController.getStudentAttendance);
router.get('/summary/:class_id/:month/:year', attendanceController.getClassAttendanceSummary);

module.exports = router;