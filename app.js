// ===============================
// API Configuration
// ===============================
const API_BASE_URL = 'http://localhost:3000/api';

// ===============================
// Auth token management
// ===============================
let authToken = localStorage.getItem('authToken');
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

// ===============================
// Check authentication (FIXED)
// ===============================
function checkAuth() {
    const isLoginPage = window.location.pathname.includes('login.html');

    if (!authToken && !isLoginPage) {
        window.location.replace('login.html');
        return;
    }

    if (authToken && isLoginPage) {
        window.location.replace('dashboard.html');
    }
}

// ===============================
// Make authenticated API requests
// ===============================
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;

    const headers = {
        'Content-Type': 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
        ...options.headers
    };

    try {
        const response = await fetch(url, { ...options, headers });

        if (response.status === 401) {
            logout();
            return null;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }

        return data;
    } catch (error) {
        console.error('API error:', error);
        showAlert(error.message, 'danger');
        throw error;
    }
}

// ===============================
// Login
// ===============================
async function login(username, password) {
    try {
        const data = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        if (data?.token) {
            authToken = data.token;
            currentUser = data.admin;

            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));

            window.location.replace('dashboard.html');
        }
    } catch {
        showAlert('Login failed. Check credentials.', 'danger');
    }
}

// ===============================
// Logout
// ===============================
function logout() {
    localStorage.clear();
    authToken = null;
    currentUser = null;
    window.location.replace('login.html');
}

// ===============================
// Alerts
// ===============================
function showAlert(message, type = 'info') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    document.body.prepend(alert);
    setTimeout(() => alert.remove(), 4000);
}

// ===============================
// Load Data
// ===============================
async function loadStudents() {
    const students = await apiRequest('/students');
    if (students) renderStudentsTable(students);
}

function renderStudentsTable(students) {
    const tbody = document.getElementById('studentsTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    students.forEach(s => {
        tbody.innerHTML += `
            <tr>
                <td>${s.student_id}</td>
                <td>${s.first_name} ${s.last_name}</td>
                <td>${s.class_name || '-'}</td>
                <td>
                    <button onclick="deleteStudent(${s.id})">Delete</button>
                </td>
            </tr>
        `;
    });
}

async function loadTeachers() {
    const teachers = await apiRequest('/teachers');
    if (teachers) renderTeachersTable(teachers);
}

function renderTeachersTable(teachers) {
    const tbody = document.getElementById('teachersTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    teachers.forEach(t => {
        tbody.innerHTML += `
            <tr>
                <td>${t.teacher_id}</td>
                <td>${t.first_name} ${t.last_name}</td>
                <td>${t.email}</td>
            </tr>
        `;
    });
}

async function loadClasses() {
    const classes = await apiRequest('/classes');
    if (classes) renderClassesTable(classes);
}

function renderClassesTable(classes) {
    const tbody = document.getElementById('classesTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    classes.forEach(c => {
        tbody.innerHTML += `
            <tr>
                <td>${c.class_name}</td>
                <td>${c.capacity}</td>
            </tr>
        `;
    });
}

async function loadDashboardStats() {
    const [students, teachers, classes] = await Promise.all([
        apiRequest('/students'),
        apiRequest('/teachers'),
        apiRequest('/classes')
    ]);

    document.getElementById('totalStudents').textContent = students?.length || 0;
    document.getElementById('totalTeachers').textContent = teachers?.length || 0;
    document.getElementById('totalClasses').textContent = classes?.length || 0;
}

// ===============================
// DOM Ready
// ===============================
document.addEventListener('DOMContentLoaded', () => {

    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', e => {
            e.preventDefault();
            login(
                document.getElementById('username').value.trim(),
                document.getElementById('password').value.trim()
            );
        });
    }

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);

    // Auth check
    checkAuth();

    // Page loaders
    if (location.pathname.includes('dashboard.html')) loadDashboardStats();
    if (location.pathname.includes('students.html')) loadStudents();
    if (location.pathname.includes('teachers.html')) loadTeachers();
    if (location.pathname.includes('classes.html')) loadClasses();
});
