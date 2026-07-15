// ============================================
// ===== MOBILE MENU TOGGLE =====
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            navLinks.classList.toggle('show');
        });

        // Close menu when a link is clicked
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function() {
                navLinks.classList.remove('show');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
                navLinks.classList.remove('show');
            }
        });
    }
});

// ============================================
// ===== ACADEMIC PLANNER (To-Do List) =====
// ============================================
let tasks = [];

// Load tasks from localStorage
function loadTasks() {
    const stored = localStorage.getItem('tasks');
    if (stored) {
        tasks = JSON.parse(stored);
    }
    renderTasks();
    updateStats();
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Render tasks to the DOM
function renderTasks() {
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');

    if (!taskList) return;

    taskList.innerHTML = '';

    if (tasks.length === 0) {
        if (emptyState) emptyState.style.display = 'block';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';

    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <span class="task-text">${escapeHtml(task.text)}</span>
            <div class="task-actions">
                <button class="complete-btn" data-index="${index}" title="Toggle complete">
                    <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                </button>
                <button class="delete-btn" data-index="${index}" title="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        taskList.appendChild(li);
    });

    // Add event listeners to buttons
    document.querySelectorAll('.complete-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.dataset.index);
            toggleTask(index);
        });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.dataset.index);
            deleteTask(index);
        });
    });
}

// Update task statistics
function updateStats() {
    const total = document.getElementById('totalTasks');
    const completed = document.getElementById('completedTasks');
    const pending = document.getElementById('pendingTasks');

    if (total) total.textContent = tasks.length;
    if (completed) completed.textContent = tasks.filter(t => t.completed).length;
    if (pending) pending.textContent = tasks.filter(t => !t.completed).length;
}

// Add a new task
function addTask(text) {
    if (text.trim() === '') return;
    tasks.push({
        text: text.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    });
    saveTasks();
    renderTasks();
    updateStats();
}

// Toggle task completion
function toggleTask(index) {
    if (index >= 0 && index < tasks.length) {
        tasks[index].completed = !tasks[index].completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Delete a task
function deleteTask(index) {
    if (index >= 0 && index < tasks.length) {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Handle task form submission
const taskForm = document.getElementById('taskForm');
if (taskForm) {
    taskForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const input = document.getElementById('taskInput');
        if (input && input.value.trim() !== '') {
            addTask(input.value);
            input.value = '';
            input.focus();
        }
    });
}

// Load tasks on page load
loadTasks();

// ============================================
// ===== CONTACT FORM VALIDATION =====
// ============================================
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Get form values
        const name = document.getElementById('name');
        const email = document.getElementById('email');
        const phone = document.getElementById('phone');
        const message = document.getElementById('message');

        // Reset errors
        clearErrors();

        let isValid = true;

        // Validate Name (not empty)
        if (!name.value.trim()) {
            showError('nameError', 'Name is required');
            name.classList.add('error');
            isValid = false;
        }

        // Validate Email (valid format)
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.value.trim()) {
            showError('emailError', 'Email is required');
            email.classList.add('error');
            isValid = false;
        } else if (!emailPattern.test(email.value.trim())) {
            showError('emailError', 'Please enter a valid email (e.g., user@domain.com)');
            email.classList.add('error');
            isValid = false;
        }

        // Validate Phone (numbers only)
        const phonePattern = /^[0-9]+$/;
        if (!phone.value.trim()) {
            showError('phoneError', 'Phone number is required');
            phone.classList.add('error');
            isValid = false;
        } else if (!phonePattern.test(phone.value.trim())) {
            showError('phoneError', 'Phone number must contain only digits');
            phone.classList.add('error');
            isValid = false;
        }

        // Validate Message (not empty)
        if (!message.value.trim()) {
            showError('messageError', 'Message is required');
            message.classList.add('error');
            isValid = false;
        }

        // If valid, show success message
        if (isValid) {
            // Hide form, show success
            contactForm.style.display = 'none';
            const successDiv = document.getElementById('formSuccess');
            if (successDiv) {
                successDiv.style.display = 'block';
            }

            // Log form data (for demo purposes)
            console.log('Form submitted:', {
                name: name.value.trim(),
                email: email.value.trim(),
                phone: phone.value.trim(),
                message: message.value.trim()
            });

            // Reset form (optional)
            contactForm.reset();
        }
    });

    // Clear errors on input
    document.querySelectorAll('#contactForm input, #contactForm textarea').forEach(field => {
        field.addEventListener('input', function() {
            this.classList.remove('error');
            const errorId = this.id + 'Error';
            const errorEl = document.getElementById(errorId);
            if (errorEl) errorEl.textContent = '';
        });
    });
}

// Helper: Show error message
function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
    }
}

// Helper: Clear all errors
function clearErrors() {
    document.querySelectorAll('.error-message').forEach(el => {
        el.textContent = '';
    });
    document.querySelectorAll('.error').forEach(el => {
        el.classList.remove('error');
    });
}

// ============================================
// ===== FORM SUCCESS RESET (if needed) =====
// ============================================
// If user wants to send another message, reload the page
// or you can add a "Send Another Message" button