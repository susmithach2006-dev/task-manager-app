// =======================================================
// CORE VARIABLES
// =======================================================
const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const taskList = document.getElementById('task-list');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');

// NEW: Variable for the filter dropdown
const filterSelect = document.getElementById('filter-select');

// Load tasks from Local Storage, ensuring tasks have an ID for filtering/editing
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
// Fix old tasks that might not have an ID (optional but good practice)
tasks = tasks.map(task => task.id ? task : { ...task, id: Date.now() + Math.random() });


// =======================================================
// 1. DATA PERSISTENCE & RENDERING
// =======================================================

// Saves the current tasks array to Local Storage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Renders the task list based on the selected filter
function renderTasks(filter = 'all') {
    taskList.innerHTML = ''; // Clear the current list

    let filteredTasks = tasks;
    
    // APPLY FILTERING LOGIC
    if (filter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (filter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }

    filteredTasks.forEach(task => {
        const listItem = document.createElement('li');
        listItem.classList.add('task-item');
        if (task.completed) {
            listItem.classList.add('completed');
        }

        // --- UPDATED RENDER LOOP TO USE task.id ---
        listItem.innerHTML = `
            <span class="task-text" data-id="${task.id}">${task.text}</span>
            <div class="task-actions">
                <button class="edit-btn" data-id="${task.id}" title="Edit Task">&#9998;</button>
                <button class="complete-btn" data-id="${task.id}" title="Mark Complete">&#10003;</button>
                <button class="delete-btn" data-id="${task.id}" title="Delete Task">&#10006;</button>
            </div>
        `;
        // ------------------------------------------
        taskList.appendChild(listItem);
    });

    updateProgress();
    attachEventListeners();
}

// =======================================================
// 2. CORE ACTION FUNCTIONS (UPDATED to use ID)
// =======================================================

function addTask() {
    const text = taskInput.value.trim();
    if (text === '') {
        alert('Task cannot be empty.');
        return;
    }

    const newTask = {
        id: Date.now(), // Generate unique ID
        text: text,
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks(filterSelect.value); // Re-render with current filter
    taskInput.value = ''; 
}

// NEW: Function to toggle task completion status by ID
function toggleComplete(id) {
    // Find the original index of the task using its ID
    const taskIndex = tasks.findIndex(task => task.id == id);
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        renderTasks(filterSelect.value); // Re-render with the current filter applied
    }
}

// NEW: Function to delete a task by ID
function deleteTask(id) {
    // Use filter() to create a new array without the task to be deleted
    tasks = tasks.filter(task => task.id != id); 
    saveTasks();
    renderTasks(filterSelect.value);
}

// NEW: Function to handle inline task editing by ID
function editTask(id) {
    // Find the original index of the task using its ID
    const taskIndex = tasks.findIndex(task => task.id == id);
    if (taskIndex === -1) return; // Should not happen

    const listItem = taskList.querySelector(`[data-id="${id}"]`).closest('.task-item');
    const taskTextSpan = listItem.querySelector('.task-text');
    
    // 1. Replace the text span with an input field
    const originalText = tasks[taskIndex].text;
    taskTextSpan.innerHTML = `<input type="text" class="edit-input" value="${originalText}">`;
    
    const editInput = listItem.querySelector('.edit-input');
    editInput.focus();
    
    // 2. Define the logic to save the edit
    const saveEdit = () => {
        const newText = editInput.value.trim();
        if (newText && newText !== originalText) {
            tasks[taskIndex].text = newText;
            saveTasks();
        }
        renderTasks(filterSelect.value); // Re-render with the saved text and current filter
    };
    
    // 3. Attach listeners to save the edit
    editInput.addEventListener('blur', saveEdit); // Save when user clicks away
    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEdit();
        }
    });
}


// =======================================================
// 3. PROGRESS & EVENT LISTENERS
// =======================================================

function updateProgress() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;

    if (totalTasks === 0) {
        progressBar.style.width = '0%';
        progressText.textContent = '0% Complete';
    } else {
        const percentage = Math.round((completedTasks / totalTasks) * 100);
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `${percentage}% Complete`;
    }
}

// UPDATED: Attaches event listeners using data-id
function attachEventListeners() {
    // We remove all previous listeners and re-attach them to the new buttons
    // This is safer than relying on event delegation for a small app

    document.querySelectorAll('.complete-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.getAttribute('data-id'));
            toggleComplete(id);
        });
    });

    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.getAttribute('data-id'));
            deleteTask(id);
        });
    });

    document.querySelectorAll('.edit-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.getAttribute('data-id'));
            editTask(id);
        });
    });
}


// =======================================================
// 4. INITIALIZATION & FILTER LISTENER
// =======================================================

// Event listener for the Add Task button
addTaskBtn.addEventListener('click', addTask);

// Event listener for the Enter key in the input field
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// NEW: Event listener for the filter change
filterSelect.addEventListener('change', (e) => {
    renderTasks(e.target.value);
});

// Load tasks when the page first loads
// Pass the current filter value on initial load
renderTasks(filterSelect.value);
// --- Add this function and event listener to script.js ---

const clearCompletedBtn = document.getElementById('clear-completed-btn');

function clearCompleted() {
    // Filter the tasks array to keep only the incomplete tasks
    tasks = tasks.filter(task => !task.completed); 
    saveTasks();
    // Re-render the list using the current filter (e.g., 'all' or 'active')
    renderTasks(filterSelect.value); 
}

// Attach the listener
clearCompletedBtn.addEventListener('click', clearCompleted);