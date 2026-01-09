const pool = require('../config/db');

// Get all teachers
const getAllTeachers = async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM teachers ORDER BY id DESC');
        res.json(rows);
    } catch (error) {
        console.error('Get teachers error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get teacher by ID
const getTeacherById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.execute('SELECT * FROM teachers WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Teacher not found' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('Get teacher error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Create teacher
const createTeacher = async (req, res) => {
    try {
        const {
            teacher_id,
            first_name,
            last_name,
            email,
            phone,
            address,
            qualification,
            hire_date,
            salary
        } = req.body;

        const [result] = await pool.execute(
            `INSERT INTO teachers 
            (teacher_id, first_name, last_name, email, phone, address, qualification, hire_date, salary) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [teacher_id, first_name, last_name, email, phone, address, qualification, hire_date, salary]
        );

        res.status(201).json({
            message: 'Teacher created successfully',
            id: result.insertId
        });
    } catch (error) {
        console.error('Create teacher error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Update teacher
const updateTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const fields = Object.keys(updates).map(field => `${field} = ?`).join(', ');
        const values = Object.values(updates);
        values.push(id);

        await pool.execute(
            `UPDATE teachers SET ${fields} WHERE id = ?`,
            values
        );

        res.json({ message: 'Teacher updated successfully' });
    } catch (error) {
        console.error('Update teacher error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Delete teacher
const deleteTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.execute('DELETE FROM teachers WHERE id = ?', [id]);
        res.json({ message: 'Teacher deleted successfully' });
    } catch (error) {
        console.error('Delete teacher error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = {
    getAllTeachers,
    getTeacherById,
    createTeacher,
    updateTeacher,
    deleteTeacher
};