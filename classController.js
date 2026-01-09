const pool = require('../config/db');

// Get all classes with student count
const getAllClasses = async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT c.*, COUNT(s.id) as student_count 
            FROM classes c 
            LEFT JOIN students s ON c.id = s.class_id 
            GROUP BY c.id 
            ORDER BY c.class_name
        `);
        res.json(rows);
    } catch (error) {
        console.error('Get classes error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get class by ID with students
const getClassById = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Get class info
        const [classRows] = await pool.execute('SELECT * FROM classes WHERE id = ?', [id]);
        
        if (classRows.length === 0) {
            return res.status(404).json({ error: 'Class not found' });
        }

        // Get students in this class
        const [studentRows] = await pool.execute(
            'SELECT * FROM students WHERE class_id = ? ORDER BY first_name',
            [id]
        );

        // Get subjects for this class
        const [subjectRows] = await pool.execute(
            'SELECT * FROM subjects WHERE class_id = ?',
            [id]
        );

        res.json({
            ...classRows[0],
            students: studentRows,
            subjects: subjectRows
        });
    } catch (error) {
        console.error('Get class error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Create class
const createClass = async (req, res) => {
    try {
        const { class_name, class_section, capacity } = req.body;
        
        const [result] = await pool.execute(
            'INSERT INTO classes (class_name, class_section, capacity) VALUES (?, ?, ?)',
            [class_name, class_section, capacity]
        );

        res.status(201).json({
            message: 'Class created successfully',
            id: result.insertId
        });
    } catch (error) {
        console.error('Create class error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Update class
const updateClass = async (req, res) => {
    try {
        const { id } = req.params;
        const { class_name, class_section, capacity } = req.body;

        await pool.execute(
            'UPDATE classes SET class_name = ?, class_section = ?, capacity = ? WHERE id = ?',
            [class_name, class_section, capacity, id]
        );

        res.json({ message: 'Class updated successfully' });
    } catch (error) {
        console.error('Update class error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Delete class
const deleteClass = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.execute('DELETE FROM classes WHERE id = ?', [id]);
        res.json({ message: 'Class deleted successfully' });
    } catch (error) {
        console.error('Delete class error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = {
    getAllClasses,
    getClassById,
    createClass,
    updateClass,
    deleteClass
};