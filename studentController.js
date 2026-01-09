const pool = require('../config/db');

// Get all students with class info
const getAllStudents = async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT s.*, c.class_name 
            FROM students s 
            LEFT JOIN classes c ON s.class_id = c.id 
            ORDER BY s.id DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Get students error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get single student
const getStudentById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.execute(`
            SELECT s.*, c.class_name 
            FROM students s 
            LEFT JOIN classes c ON s.class_id = c.id 
            WHERE s.id = ?
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('Get student error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Create new student
const createStudent = async (req, res) => {
    try {
        const {
            student_id,
            first_name,
            last_name,
            email,
            phone,
            address,
            date_of_birth,
            gender,
            enrollment_date,
            class_id
        } = req.body;

        const [result] = await pool.execute(
            `INSERT INTO students 
            (student_id, first_name, last_name, email, phone, address, date_of_birth, gender, enrollment_date, class_id) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [student_id, first_name, last_name, email, phone, address, date_of_birth, gender, enrollment_date, class_id]
        );

        res.status(201).json({
            message: 'Student created successfully',
            id: result.insertId
        });
    } catch (error) {
        console.error('Create student error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Student ID or Email already exists' });
        } else {
            res.status(500).json({ error: 'Server error' });
        }
    }
};

// Update student
const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        // Build dynamic update query
        const fields = Object.keys(updates).map(field => `${field} = ?`).join(', ');
        const values = Object.values(updates);
        values.push(id);

        if (!fields) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        await pool.execute(
            `UPDATE students SET ${fields} WHERE id = ?`,
            values
        );

        res.json({ message: 'Student updated successfully' });
    } catch (error) {
        console.error('Update student error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Delete student
const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.execute('DELETE FROM students WHERE id = ?', [id]);
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        console.error('Delete student error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent
};