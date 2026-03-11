// ─── Index Page JavaScript (Employee List) ──────────────────────────
const API_URL = '/api/employees';

// DOM Elements
const tableBody = document.getElementById('employeeTableBody');
const table = document.getElementById('employeeTable');
const emptyState = document.getElementById('emptyState');
const employeeCount = document.getElementById('employeeCount');
const toastContainer = document.getElementById('toastContainer');

// Edit modal
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');

// View modal
const viewModal = document.getElementById('viewModal');

// Confirm modal
const confirmModal = document.getElementById('confirmModal');
let pendingDeleteId = null;
let pendingDeleteName = '';

// ─── Initialize ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    fetchEmployees();

    // Confirm delete button
    document.getElementById('confirmYesBtn').addEventListener('click', async () => {
        closeConfirm();
        await deleteEmployee(pendingDeleteId, pendingDeleteName);
    });
});

// ─── Fetch Employees ─────────────────────────────────────────────────
async function fetchEmployees() {
    try {
        const res = await fetch(API_URL);
        const data = await res.json();

        if (data.success) {
            renderTable(data.data);
        }
    } catch (err) {
        showToast('error', 'Failed to load employees. Is the server running?');
    }
}

// ─── Render Table ────────────────────────────────────────────────────
function renderTable(employees) {
    tableBody.innerHTML = '';

    if (employees.length === 0) {
        table.classList.remove('has-data');
        emptyState.classList.remove('hidden');
        employeeCount.textContent = '0 employees';
        return;
    }

    table.classList.add('has-data');
    emptyState.classList.add('hidden');
    employeeCount.textContent = `${employees.length} employee${employees.length !== 1 ? 's' : ''}`;

    employees.forEach((emp, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${escapeHTML(emp.name)}</td>
            <td>${escapeHTML(emp.email)}</td>
            <td>${escapeHTML(emp.mobile)}</td>
            <td>${escapeHTML(emp.department)}</td>
            <td>₹${Number(emp.salary).toLocaleString('en-IN')}</td>
            <td>
                <div class="action-btns">
                    <button class="btn btn-info btn-sm" onclick="viewEmployee('${emp.id}')" title="View">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        View
                    </button>
                    <button class="btn btn-warning btn-sm" onclick="openEditModal('${emp.id}')" title="Edit">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        Edit
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="confirmDelete('${emp.id}', '${escapeHTML(emp.name)}')" title="Delete">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        Delete
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

// ─── View Employee ───────────────────────────────────────────────────
async function viewEmployee(id) {
    try {
        const res = await fetch(API_URL);
        const data = await res.json();
        const emp = data.data.find(e => e.id === id);

        if (!emp) {
            showToast('error', 'Employee not found');
            return;
        }

        document.getElementById('viewContent').innerHTML = `
            <table class="detail-table">
                <tr><td class="detail-label">Name</td><td>${escapeHTML(emp.name)}</td></tr>
                <tr><td class="detail-label">Email</td><td>${escapeHTML(emp.email)}</td></tr>
                <tr><td class="detail-label">Mobile</td><td>${escapeHTML(emp.mobile)}</td></tr>
                <tr><td class="detail-label">Department</td><td>${escapeHTML(emp.department)}</td></tr>
                <tr><td class="detail-label">Salary</td><td>₹${Number(emp.salary).toLocaleString('en-IN')}</td></tr>
                <tr><td class="detail-label">Added</td><td>${new Date(emp.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td></tr>
            </table>
        `;
        viewModal.classList.add('active');
    } catch (err) {
        showToast('error', 'Failed to load employee data.');
    }
}

function closeViewModal() {
    viewModal.classList.remove('active');
}

viewModal.addEventListener('click', (e) => {
    if (e.target === viewModal) closeViewModal();
});

// ─── Delete Employee ─────────────────────────────────────────────────
function confirmDelete(id, name) {
    pendingDeleteId = id;
    pendingDeleteName = name;
    confirmModal.classList.add('active');
}

function closeConfirm() {
    confirmModal.classList.remove('active');
    pendingDeleteId = null;
    pendingDeleteName = '';
}

confirmModal.addEventListener('click', (e) => {
    if (e.target === confirmModal) closeConfirm();
});

async function deleteEmployee(id, name) {
    try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (res.ok && data.success) {
            showToast('success', `${name} has been removed.`);
            fetchEmployees();
        } else {
            showToast('error', data.message || 'Failed to delete employee');
        }
    } catch (err) {
        showToast('error', 'Network error while deleting.');
    }
}

// ─── Edit Employee (Modal) ───────────────────────────────────────────
async function openEditModal(id) {
    try {
        const res = await fetch(API_URL);
        const data = await res.json();
        const emp = data.data.find(e => e.id === id);

        if (!emp) {
            showToast('error', 'Employee not found');
            return;
        }

        document.getElementById('editId').value = emp.id;
        document.getElementById('editName').value = emp.name;
        document.getElementById('editEmail').value = emp.email;
        document.getElementById('editMobile').value = emp.mobile;
        document.getElementById('editDepartment').value = emp.department;
        document.getElementById('editSalary').value = emp.salary;

        editModal.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
        editModal.querySelectorAll('input, select').forEach(el => {
            el.classList.remove('input-error', 'input-success');
        });

        editModal.classList.add('active');
    } catch (err) {
        showToast('error', 'Failed to load employee data.');
    }
}

function closeModal() {
    editModal.classList.remove('active');
}

editModal.addEventListener('click', (e) => {
    if (e.target === editModal) closeModal();
});

// Close modals on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (editModal.classList.contains('active')) closeModal();
        if (viewModal.classList.contains('active')) closeViewModal();
        if (confirmModal.classList.contains('active')) closeConfirm();
    }
});

// Edit form submission
editForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('editId').value;
    const name = document.getElementById('editName').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const mobile = document.getElementById('editMobile').value.trim();
    const department = document.getElementById('editDepartment').value;
    const salary = document.getElementById('editSalary').value;

    let valid = true;

    if (!name) { document.getElementById('editNameError').textContent = 'Name is required'; valid = false; }
    else { document.getElementById('editNameError').textContent = ''; }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) { document.getElementById('editEmailError').textContent = 'Email is required'; valid = false; }
    else if (!emailRegex.test(email)) { document.getElementById('editEmailError').textContent = 'Invalid email format'; valid = false; }
    else { document.getElementById('editEmailError').textContent = ''; }

    if (!mobile) { document.getElementById('editMobileError').textContent = 'Mobile is required'; valid = false; }
    else if (!/^\d{10}$/.test(mobile)) { document.getElementById('editMobileError').textContent = 'Must be exactly 10 digits'; valid = false; }
    else { document.getElementById('editMobileError').textContent = ''; }

    if (!department) { document.getElementById('editDepartmentError').textContent = 'Department is required'; valid = false; }
    else { document.getElementById('editDepartmentError').textContent = ''; }

    if (!salary || isNaN(salary) || Number(salary) <= 0) { document.getElementById('editSalaryError').textContent = 'Enter a valid salary'; valid = false; }
    else { document.getElementById('editSalaryError').textContent = ''; }

    if (!valid) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, mobile, department, salary: Number(salary) })
        });

        const data = await res.json();

        if (res.ok && data.success) {
            showToast('success', `${name}'s record has been updated.`);
            closeModal();
            fetchEmployees();
        } else {
            const errMsg = data.errors ? data.errors.join(', ') : data.message;
            showToast('error', errMsg || 'Failed to update employee');
        }
    } catch (err) {
        showToast('error', 'Network error while updating.');
    }
});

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

// ─── Utility ─────────────────────────────────────────────────────────
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
