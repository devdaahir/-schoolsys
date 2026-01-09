const pool = require('../config/db');

// Add marks for student
const addMarks = async (req, res) => {
    try {
        const {
            student_id,
            class_id,
            subject_id,
            exam_type,
            marks_obtained,
            total_marks,
            entered_by
        } = req.body;

        const percentage = (marks_obtained / total_marks) * 100;
        let grade = 'F';
        
        // Simple grading system
        if (percentage >= 90) grade = 'A+';
        else if (percentage >= 80) grade = 'A';
        else if (percentage >= 70) grade = 'B';
        else if (percentage >= 60) grade = 'C';
        else if (percentage >= 50) grade = 'D';

        const [result] = await pool.execute(
            `INSERT INTO marks 
            (student_id, class_id, subject_id, exam_type, marks_obtained, total_marks, percentage, grade, entered_by) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [student_id, class_id, subject_id, exam_type, marks_obtained, total_marks, percentage, grade, entered_by]
        );

        res.status(201).json({
            message: 'Marks added successfully',
            id: result.insertId,
            percentage,
            grade
        });
    } catch (error) {
        console.error('Add marks error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get student marks
const getStudentMarks = async (req, res) => {
    try {
        const { student_id } = req.params;
        const { exam_type } = req.query;

        let query = `
            SELECT m.*, s.subject_name, c.class_name 
            FROM marks m
            JOIN subjects s ON m.subject_id = s.id
            JOIN classes c ON m.class_id = c.id
            WHERE m.student_id = ?
        `;
        const params = [student_id];

        if (exam_type) {
            query += ' AND m.exam_type = ?';
            params.push(exam_type);
        }

        query += ' ORDER BY m.created_at DESC';

        const [rows] = await pool.execute(query, params);

        // Calculate average
        const average = rows.length > 0 
            ? rows.reduce((sum, mark) => sum + mark.percentage, 0) / rows.length 
            : 0;

        res.json({
            marks: rows,
            average: average.toFixed(2),
            total_exams: rows.length
        });
    } catch (error) {
        console.error('Get student marks error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Update marks
const updateMarks = async (req, res) => {
    try {
        const { id } = req.params;
        const { marks_obtained, total_marks, remarks } = req.body;

        // Get existing marks to recalculate
        const [existing] = await pool.execute('SELECT * FROM marks WHERE id = ?', [id]);
        
        if (existing.length === 0) {
            return res.status(404).json({ error: 'Marks record not found' });
        }

        const percentage = (marks_obtained / total_marks) * 100;
        let grade = 'F';
        
        if (percentage >= 90) grade = 'A+';
        else if (percentage >= 80) grade = 'A';
        else if (percentage >= 70) grade = 'B';
        else if (percentage >= 60) grade = 'C';
        else if (percentage >= 50) grade = 'D';

        await pool.execute(
            `UPDATE marks SET 
            marks_obtained = ?, 
            total_marks = ?, 
            percentage = ?, 
            grade = ?, 
            remarks = COALESCE(?, remarks) 
            WHERE id = ?`,
            [marks_obtained, total_marks, percentage, grade, remarks, id]
        );

        res.json({ message: 'Marks updated successfully', percentage, grade });
    } catch (error) {
        console.error('Update marks error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get class performance report
const getClassPerformance = async (req, res) => {
    try {
        const { class_id, exam_type } = req.params;

        const [rows] = await pool.execute(`
            SELECT 
                m.*,
                s.first_name,
                s.last_name,
                s.student_id,
                sub.subject_name
            FROM marks m
            JOIN students s ON m.student_id = s.id
            JOIN subjects sub ON m.subject_id = sub.id
            WHERE m.class_id = ? AND m.exam_type = ?
            ORDER BY s.last_name, s.first_name
        `, [class_id, exam_type]);

        // Calculate class average
        const average = rows.length > 0 
            ? rows.reduce((sum, mark) => sum + mark.percentage, 0) / rows.length 
            : 0;

        // Group by subject for analysis
        const subjectAnalysis = {};
        rows.forEach(mark => {
            if (!subjectAnalysis[mark.subject_name]) {
                subjectAnalysis[mark.subject_name] = {
                    subject_name: mark.subject_name,
                    total_students: 0,
                    average_score: 0,
                    total_score: 0
                };
            }
            subjectAnalysis[mark.subject_name].total_students++;
            subjectAnalysis[mark.subject_name].total_score += mark.percentage;
        });

        // Calculate subject averages
        Object.values(subjectAnalysis).forEach(subject => {
            subject.average_score = (subject.total_score / subject.total_students).toFixed(2);
        });

        res.json({
            marks: rows,
            class_average: average.toFixed(2),
            total_students: new Set(rows.map(r => r.student_id)).size,
            subject_analysis: Object.values(subjectAnalysis)
        });
    } catch (error) {
        console.error('Get class performance error:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = {
    addMarks,
    getStudentMarks,
    updateMarks,
    getClassPerformance
};