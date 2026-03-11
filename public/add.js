// ─── Add Employee Page JavaScript ────────────────────────────────────
const API_URL = '/api/employees';

// DOM Elements
const form = document.getElementById('employeeForm');
const toastContainer = document.getElementById('toastContainer');

const nameInput = document.getElementById('empName');
const emailInput = document.getElementById('empEmail');
const mobileInput = document.getElementById('empMobile');
const departmentInput = document.getElementById('empDepartment');
const salaryInput = document.getElementById('empSalary');

const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const mobileError = document.getElementById('mobileError');
const departmentError = document.getElementById('departmentError');
const salaryError = document.getElementById('salaryError');

// ─── Initialize ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // Real-time validation
    nameInput.addEventListener('input', () => validateField(nameInput, nameError, 'name'));
    emailInput.addEventListener('input', () => validateField(emailInput, emailError, 'email'));
    mobileInput.addEventListener('input', () => {
        mobileInput.value = mobileInput.value.replace(/\D/g, '');
        validateField(mobileInput, mobileError, 'mobile');
    });
    departmentInput.addEventListener('change', () => validateField(departmentInput, departmentError, 'department'));
    salaryInput.addEventListener('input', () => validateField(salaryInput, salaryError, 'salary'));
});

// ─── Form Submission ─────────────────────────────────────────────────
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const employee = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        mobile: mobileInput.value.trim(),
        department: departmentInput.value,
        salary: Number(salaryInput.value)
    };

    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(employee)
        });

        const data = await res.json();

        if (res.ok && data.success) {
            showToast('success', `${employee.name} added successfully! Redirecting...`);
            // Redirect to index page after 1.5 seconds
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            const errMsg = data.errors ? data.errors.join(', ') : data.message;
            showToast('error', errMsg || 'Failed to add employee');
        }
    } catch (err) {
        showToast('error', 'Network error. Make sure the server is running.');
    }
});

// ─── Validation ──────────────────────────────────────────────────────
function validateForm() {
    let isValid = true;
    if (!validateField(nameInput, nameError, 'name')) isValid = false;
    if (!validateField(emailInput, emailError, 'email')) isValid = false;
    if (!validateField(mobileInput, mobileError, 'mobile')) isValid = false;
    if (!validateField(departmentInput, departmentError, 'department')) isValid = false;
    if (!validateField(salaryInput, salaryError, 'salary')) isValid = false;
    return isValid;
}

function validateField(input, errorSpan, type) {
    const value = input.value.trim();
    let error = '';

    switch (type) {
        case 'name':
            if (!value) error = 'Employee name is required';
            else if (value.length < 2) error = 'Name must be at least 2 characters';
            break;
        case 'email':
            if (!value) error = 'Email address is required';
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Enter a valid email address';
            break;
        case 'mobile':
            if (!value) error = 'Mobile number is required';
            else if (!/^\d{10}$/.test(value)) error = 'Mobile number must be exactly 10 digits';
            break;
        case 'department':
            if (!value) error = 'Please select a department';
            break;
        case 'salary':
            if (!value) error = 'Salary is required';
            else if (isNaN(Number(value)) || Number(value) <= 0) error = 'Enter a valid salary amount';
            break;
    }

    errorSpan.textContent = error;
    if (error) {
        input.classList.add('input-error');
        input.classList.remove('input-success');
        return false;
    } else if (value) {
        input.classList.remove('input-error');
        input.classList.add('input-success');
        return true;
    } else {
        input.classList.remove('input-error', 'input-success');
        return true;
    }
}

// ─── Toast ───────────────────────────────────────────────────────────
function showToast(type, message) {
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}
