const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'employees.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Helper Functions ────────────────────────────────────────────────

function readEmployees() {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            fs.writeFileSync(DATA_FILE, '[]');
        }
        const data = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (err) {
        return [];
    }
}

function writeEmployees(employees) {
    // Ensure data directory exists
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(employees, null, 2), 'utf-8');
}

// ─── Validation Helper ──────────────────────────────────────────────

function validateEmployee(employee) {
    const errors = [];
    if (!employee.name || employee.name.trim() === '') {
        errors.push('Employee Name is required');
    }
    if (!employee.email || employee.email.trim() === '') {
        errors.push('Email is required');
    } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(employee.email)) {
            errors.push('Email must be in a valid format');
        }
    }
    if (!employee.mobile || employee.mobile.trim() === '') {
        errors.push('Mobile Number is required');
    } else if (!/^\d{10}$/.test(employee.mobile)) {
        errors.push('Mobile Number must be exactly 10 digits');
    }
    if (!employee.department || employee.department.trim() === '') {
        errors.push('Department is required');
    }
    if (employee.salary === undefined || employee.salary === null || employee.salary === '') {
        errors.push('Salary is required');
    } else if (isNaN(Number(employee.salary)) || Number(employee.salary) <= 0) {
        errors.push('Salary must be a positive number');
    }
    return errors;
}

// ─── API Routes ──────────────────────────────────────────────────────

// GET all employees
app.get('/api/employees', (req, res) => {
    try {
        const employees = readEmployees();
        // Sort newest first
        employees.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        res.status(200).json({
            success: true,
            count: employees.length,
            data: employees
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to fetch employees', error: err.message });
    }
});

// POST - Create new employee
app.post('/api/employees', (req, res) => {
    try {
        const { name, email, mobile, department, salary } = req.body;

        const errors = validateEmployee({ name, email, mobile, department, salary });
        if (errors.length > 0) {
            return res.status(400).json({ success: false, errors });
        }

        const employees = readEmployees();

        // Check for duplicate email
        const duplicate = employees.find(emp => emp.email.toLowerCase() === email.toLowerCase());
        if (duplicate) {
            return res.status(409).json({ success: false, errors: ['An employee with this email already exists'] });
        }

        const newEmployee = {
            id: uuidv4(),
            name: name.trim(),
            email: email.trim().toLowerCase(),
            mobile: mobile.trim(),
            department: department.trim(),
            salary: Number(salary),
            createdAt: new Date().toISOString()
        };

        employees.push(newEmployee);
        writeEmployees(employees);

        res.status(201).json({
            success: true,
            message: 'Employee added successfully',
            data: newEmployee
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to add employee', error: err.message });
    }
});

// PUT - Update employee by ID
app.put('/api/employees/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, mobile, department, salary } = req.body;

        const errors = validateEmployee({ name, email, mobile, department, salary });
        if (errors.length > 0) {
            return res.status(400).json({ success: false, errors });
        }

        const employees = readEmployees();
        const index = employees.findIndex(emp => emp.id === id);

        if (index === -1) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }

        // Check for duplicate email (excluding current employee)
        const duplicate = employees.find(emp => emp.email.toLowerCase() === email.toLowerCase() && emp.id !== id);
        if (duplicate) {
            return res.status(409).json({ success: false, errors: ['Another employee with this email already exists'] });
        }

        employees[index] = {
            ...employees[index],
            name: name.trim(),
            email: email.trim().toLowerCase(),
            mobile: mobile.trim(),
            department: department.trim(),
            salary: Number(salary),
            updatedAt: new Date().toISOString()
        };

        writeEmployees(employees);

        res.status(200).json({
            success: true,
            message: 'Employee updated successfully',
            data: employees[index]
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to update employee', error: err.message });
    }
});

// DELETE - Delete employee by ID
app.delete('/api/employees/:id', (req, res) => {
    try {
        const { id } = req.params;
        const employees = readEmployees();
        const index = employees.findIndex(emp => emp.id === id);

        if (index === -1) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }

        const deleted = employees.splice(index, 1);
        writeEmployees(employees);

        res.status(200).json({
            success: true,
            message: 'Employee deleted successfully',
            data: deleted[0]
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to delete employee', error: err.message });
    }
});

// ─── Start Server ────────────────────────────────────────────────────

app.listen(PORT, () => {
    console.log(`\n🚀 Employee Management Local Server running at http://localhost:${PORT}`);
    console.log(`📁 API Base URL: http://localhost:${PORT}/api/employees\n`);
});
