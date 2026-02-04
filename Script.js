// State & Selectors
let currentFilter = 'all';
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const pendingCount = document.getElementById('pendingCount');
const filterTitle = document.getElementById('filterTitle');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    updateDate();
    renderTasks();
});

// Update Header Date
function updateDate() {
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    document.getElementById('dateDisplay').innerText = new Date().toLocaleDateString(undefined, options);
}

// Sidebar Navigation Logic
document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelector('.nav-item.active').classList.remove('active');
        e.target.classList.add('active');

        currentFilter = e.target.getAttribute('data-filter');
        filterTitle.innerText = e.target.innerText;
        renderTasks();
    });
});

// Create Task
document.getElementById('addBtn').addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') addTask() });

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    const newTask = {
        id: Date.now().toString(),
        text,
        completed: false
    };

    const tasks = getTasks();
    tasks.unshift(newTask);
    saveTasks(tasks);

    taskInput.value = '';
    renderTasks();
}

// Toggle Task Completion
window.toggleTask = (id) => {
    const tasks = getTasks();
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks(tasks);
        renderTasks();
    }
};

// Delete Individual Task
window.deleteTask = (id) => {
    const tasks = getTasks().filter(t => t.id !== id);
    saveTasks(tasks);
    renderTasks();
};

// Bulk Clear Completed
document.getElementById('clearCompleted').addEventListener('click', () => {
    const tasks = getTasks().filter(t => !t.completed);
    saveTasks(tasks);
    renderTasks();
});

// Core Rendering Engine
function renderTasks() {
    const allTasks = getTasks();
    taskList.innerHTML = '';

    const filtered = allTasks.filter(task => {
        if (currentFilter === 'pending') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    if (filtered.length === 0) {
        taskList.innerHTML = `<li class="empty-state">No ${currentFilter} tasks to show.</li>`;
    }

    filtered.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.innerHTML = `
            <div class="task-content" onclick="toggleTask('${task.id}')">
                <div class="checkbox ${task.completed ? 'checked' : ''}"></div>
                <span class="task-text ${task.completed ? 'completed' : ''}">${task.text}</span>
            </div>
            <button class="delete-btn" onclick="deleteTask('${task.id}')">Delete</button>
        `;
        taskList.appendChild(li);
    });

    pendingCount.innerText = allTasks.filter(t => !t.completed).length;
}

// Storage Helpers
function getTasks() { return JSON.parse(localStorage.getItem('tasks')) || []; }
function saveTasks(tasks) { localStorage.setItem('tasks', JSON.stringify(tasks)); }