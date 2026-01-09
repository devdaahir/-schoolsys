const pool = require('../config/db');

// Mark attendance for multiple students
const markAttendance = async (req, res) => {
    try {
        const { class_id, attendance_date, attendance_data, marked_by } = req.body;

        // Start transaction
        const connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            // Delete existing attendance for this date and class
            await connection.execute(
                'DELETE FROM attendance WHERE attendance_date = ? AND class_id = ?',
                [attendance_date, class_id]
            );

            // Insert new attendance records
            for (const record of attendance_data) {
                await connection.execute(
                    'INSERT INTO attendance (student_id, class_id, attendance_date, status, remarks, marked_by) VALUES (?, ?, ?, ?, ?, ?)',
                    [record.student_id, class_id, attendance_date, record.status, record.remarks || '', marked_by]
                );
            }

            await connection.commit();
            res.json({ message: 'Attendance marked successfully' });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error('Mark attendance error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get attendance by class and date
const getAttendanceByDate = async (req, res) => {
    try {
        const { class_id, date } = req.params;

        const [rows] = await pool.execute(`
            SELECT a.*, s.first_name, s.last_name, s.student_id 
            FROM attendance a 
            JOIN students s ON a.student_id = s.id 
            WHERE a.class_id = ? AND a.attendance_date = ? 
            ORDER BY s.first_name
        `, [class_id, date]);

        res.json(rows);
    } catch (error) {
        console.error('Get attendance error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get attendance history for a student
const getStudentAttendance = async (req, res) => {
    try {
        const { student_id } = req.params;
        const { start_date, end_date } = req.query;

        let query = `
            SELECT a.*, c.class_name 
            FROM attendance a 
            JOIN classes c ON a.class_id = c.id 
            WHERE a.student_id = ?
        `;
        const params = [student_id];

        if (start_date && end_date) {
            query += ' AND a.attendance_date BETWEEN ? AND ?';
            params.push(start_date, end_date);
        }

        query += ' ORDER BY a.attendance_date DESC LIMIT 100';

        const [rows] = await pool.execute(query, params);
        
        // Calculate statistics
        const total = rows.length;
        const present = rows.filter(r => r.status === 'Present').length;
        const absent = rows.filter(r => r.status === 'Absent').length;
        const attendance_rate = total > 0 ? ((present / total) * 100).toFixed(2) : 0;

        res.json({
            attendance: rows,
            statistics: {
                total,
                present,
                absent,
                attendance_rate
            }
        });
    } catch (error) {
        console.error('Get student attendance error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get class attendance summary
const getClassAttendanceSummary = async (req, res) => {
    try {
        const { class_id, month, year } = req.params;

        const [rows] = await pool.execute(`
            SELECT 
                a.attendance_date,
                COUNT(CASE WHEN a.status = 'Present' THEN 1 END) as present_count,
                COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) as absent_count,
                COUNT(CASE WHEN a.status = 'Late' THEN 1 END) as late_count,
                COUNT(*) as total_students
            FROM attendance a
            WHERE a.class_id = ? 
                AND YEAR(a.attendance_date) = ? 
                AND MONTH(a.attendance_date) = ?
            GROUP BY a.attendance_date
            ORDER BY a.attendance_date DESC
        `, [class_id, year, month]);

        res.json(rows);
    } catch (error) {
        console.error('Get class attendance summary error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = {
    markAttendance,
    getAttendanceByDate,
    getStudentAttendance,
    getClassAttendanceSummary
};