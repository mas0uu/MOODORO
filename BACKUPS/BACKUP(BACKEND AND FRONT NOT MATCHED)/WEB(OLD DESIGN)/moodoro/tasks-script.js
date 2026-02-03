
let tasks = [];
let currentlyEditingIndex = null; // Track the task being edited

document.addEventListener('click', handleClickOutsideEditing);

function addTask(event) {
    event.preventDefault();
    
    const taskName = document.getElementById('taskName').value;
    const pomodoroCount = parseInt(document.getElementById('pomodoroCount').value);

    const newTask = {
        name: taskName,
        pomodoros: pomodoroCount,
        completed: false
    };

    tasks.push(newTask);
    
    document.getElementById('addTaskForm').reset();
    renderTasks();
}

//add a task
tasks.push({ name: 'Test Task', pomodoros: 1, completed: false });
renderTasks();

tasks = [];
renderTasks();

// Render the task list
function renderTasks() {
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = ''; // Clear the existing task list

    // if tasks array is empty
    if (tasks.length === 0) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('no-tasks-message');
        messageElement.innerHTML = 'NO TASKS ADDED';
        taskList.appendChild(messageElement);
        return; // Exit function if no tasks are present
    }

    const sortedTasks = tasks.sort((a, b) => a.completed - b.completed);

    sortedTasks.forEach((task, index) => {
        const taskItem = document.createElement('div');
        taskItem.classList.add('task');

        if (task.completed) {
            taskItem.classList.add('completed');
        }

        taskItem.innerHTML = `
            <div class="task-header">
                <input type="checkbox" class="task-checkbox" id="task-${index}" ${task.completed ? 'checked' : ''} onclick="toggleTaskCompletion(${index})">
                <span class="task-name">${task.name}</span>
                <div class="task-buttons">
                    <button class="edit-button" ${task.completed ? 'disabled' : ''} onclick="editTask(${index})">
                        <img src="images/task-edit-icon.png" alt="Edit">
                    </button>
                    <button class="delete-button" onclick="confirmDeleteTask(${index})">
                        <img src="images/task-del-icon.png" alt="Delete">
                    </button>
                </div>
            </div>
            <div class="pomodoro-count"><span>${task.pomodoros} Pomodoros</span></div>
            <hr class="task-separator">
        `;

        taskList.appendChild(taskItem);
    });
}

function toggleTaskCompletion(index) {
    tasks[index].completed = !tasks[index].completed;

    const taskElement = document.getElementById(`task-${index}`).closest('.task');
    const taskNameElement = taskElement.querySelector('.task-name');
    
    taskNameElement.style.textDecoration = tasks[index].completed ? "line-through" : "none";

    renderTasks();
}

// Edit task
function editTask(index) {
    // if another task is being edited
    if (currentlyEditingIndex !== null && currentlyEditingIndex !== index) {
        document.getElementById('confirmWindow3').style.display = 'block'; // Show unsaved changes confirmation
        return;
    }

    const taskElement = document.getElementById(`task-${index}`).closest('.task');
    const taskNameElement = taskElement.querySelector('.task-name');
    const oldName = taskNameElement.textContent;

    taskNameElement.innerHTML = `<input type="text" value="${oldName}" class="task-edit-input" />`;

    const inputField = taskNameElement.querySelector('input');
    inputField.focus();

    inputField.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            saveTask(index);
        }
    });

    const taskButtons = taskElement.querySelector('.task-buttons');
    taskButtons.innerHTML = `
        <button class="save-task-button" onclick="saveTask(${index})">
            <img src="images/save-task-icon.png" alt="Save">
        </button>
        <button class="cancel-edit-button" onclick="cancelEditTask(${index}, '${oldName}')">
            <img src="images/cancel-edit-icon.png" alt="Cancel">
        </button>
    `;
    
    currentlyEditingIndex = index; // as being edited
}

// edited task
function saveTask(index) {
    const inputField = document.querySelector('.task-edit-input');
    if (inputField) {
        tasks[index].name = inputField.value;
        renderTasks();
        currentlyEditingIndex = null;
    }
}
// Cancel editing task
function cancelEditTask(index, oldName) {
    // canceling changes
    document.getElementById('confirmWindow3').style.display = 'block';

    // discard changes
    document.getElementById('confirmUnsavedChangesButton').onclick = function() {
        // revert to old task name
        tasks[index].name = oldName;
        
        closeWindow('confirmWindow3');
        
        // re-render the tasks list 
        renderTasks();
        
        // editing state
        currentlyEditingIndex = null;
    };

    //  return to editing
    document.getElementById('cancelUnsavedChangesButton').onclick = function() {
         
        closeWindow('confirmWindow3');
        
        // Restore the task name in the editable field (don't re-render tasks yet)
        const taskElement = document.getElementById(`task-${index}`).closest('.task');
        const taskNameElement = taskElement.querySelector('.task-name');
        taskNameElement.innerHTML = `<input type="text" value="${oldName}" class="task-edit-input" />`;

        // focus  
        const inputField = taskNameElement.querySelector('input');
        inputField.focus();

        //  save task on Enter key
        inputField.addEventListener('keydown', function(event) {
            if (event.key === 'Enter') {
                saveTask(index);
            }
        });
 
        const taskButtons = taskElement.querySelector('.task-buttons');
        taskButtons.innerHTML = `
            <button class="save-task-button" onclick="saveTask(${index})">
                <img src="images/save-task-icon.png" alt="Save">
            </button>
            <button class="cancel-edit-button" onclick="cancelEditTask(${index}, '${oldName}')">
                <img src="images/cancel-edit-icon.png" alt="Cancel">
            </button>
        `;
         
        currentlyEditingIndex = index;  
    };
}
 
function closeWindow(windowId) {
    document.getElementById(windowId).style.display = 'none';
}



//  clicks outside the editing task
function handleClickOutsideEditing(event) {
    const isClickInsideTask = event.target.closest('.task');
    const isClickInsideModal = event.target.closest('.modal'); 
    const isEditButtonClick = event.target.closest('.edit-button'); 

    // show confirmation for unsaved changes
    if (currentlyEditingIndex !== null && !isClickInsideTask && !isClickInsideModal && !isEditButtonClick) {
        document.getElementById('confirmWindow3').style.display = 'block';  
    }
}

// Confirm task deletion
function confirmDeleteTask(index) {
    document.getElementById('confirmWindow').style.display = 'block'; 
    const confirmDeleteButton = document.getElementById('confirmDeleteButton');
    
    confirmDeleteButton.onclick = function() {
        deleteTask(index);
    };
}

// Delete task
function deleteTask(index) {
    tasks.splice(index, 1);  
    renderTasks();
    document.getElementById('confirmWindow').style.display = 'none'; 
}

//clear task list
function showConfirmWindow() {
    if (tasks.length > 0) {
        document.getElementById('confirmWindow2').style.display = 'block';  
    } else {
        alert('There are no tasks to clear!');
    }
}

function confirmClearTaskList() {
    clearTaskList();
    closeWindow('confirmWindow2');
}

// Clear all tasks
function clearTaskList() {
    tasks = [];  
    renderTasks();  
}