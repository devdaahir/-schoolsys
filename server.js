const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const studentRoutes = require('./routes/students');
const teacherRoutes = require('./routes/teachers');
const classRoutes = require('./routes/classes');
const attendanceRoutes = require('./routes/attendance');
const markRoutes = require('./routes/marks');

const app = express();

// Middleware
app.use(cors({
    origin: ['http://localhost:5500', 'http://127.0.0.1:5500'], // Frontend origin
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Horyaal System API is running' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/marks', markRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
});

const PORT = process.env.PORT || 3000;
const pool = require('./config/db');
const bcrypt = require('bcryptjs');

// Ensure a default admin exists (username: Admin, password: 123) if none present
async function ensureDefaultAdmin() {
    try {
        const defaultUsername = process.env.DEFAULT_ADMIN_USERNAME || 'Admin';
        const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || '123';

        const [rows] = await pool.execute('SELECT * FROM admins WHERE username = ?', [defaultUsername]);

        if (rows.length === 0) {
            const hashed = await bcrypt.hash(defaultPassword, 10);
            await pool.execute(
                'INSERT INTO admins (username, password_hash, full_name, email, created_at) VALUES (?, ?, ?, ?, NOW())',
                [defaultUsername, hashed, 'Default Admin', 'admin@example.com']
            );
            console.log(`✅ Created default admin user '${defaultUsername}'`);
        } else {
            console.log(`ℹ️ Default admin '${defaultUsername}' already exists`);
        }
    } catch (err) {
        console.error('Error ensuring default admin:', err.message || err);
    }
}

// Start server after ensuring default admin
ensureDefaultAdmin().finally(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Horyaal System API running on port ${PORT}`);
        console.log(`📚 API Documentation:`);
        console.log(`   POST   /api/auth/login`);
        console.log(`   GET    /api/students`);
        console.log(`   GET    /api/teachers`);
        console.log(`   GET    /api/classes`);
        console.log(`   POST   /api/attendance/mark`);
        console.log(`   POST   /api/marks`);
    });
});