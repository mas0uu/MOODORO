let tasks = [];
let currentlyEditingIndex = null;  
document.addEventListener('click', handleClickOutsideEditing);

//Load Task when User Login
document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();
    renderTasks();
});

function addTask(event) {
    event.preventDefault();

    const taskName = document.getElementById('taskName').value.trim();
    const pomodoroCount = parseInt(document.getElementById('pomodoroCount').value);

    if (taskName === '') {
        showTaskEmpty(); // Function to handle showing an empty task error
        document.getElementById('taskName').focus(); // Focus back on the input field
        return;
    }

    const newTask = {
        name: taskName,
        pomodoros: pomodoroCount,
        completed: false
    };

    //Add task to database
    const formData = new FormData();
    formData.append('action', 'addTaskForm');
    formData.append('task_description', taskName);
    formData.append('pomodoro_count', pomodoroCount);

    // Send data to PHP via AJAX
    fetch('./assets/php/addTask.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.text())
    .then(data => {
        // console.log(data); // You can show a success message here
        if (data === "Task added successfully!") {
            fetchTasks();
            document.getElementById('addTaskForm').reset();
            renderTasks();        // Re-render the tasks after successful submission
        } else {
            alert("Error: " + data); // Handle the error message from PHP
        }
    })
    .catch(error => {
        console.error('Error:', error);
    });
}

function renderTasks() {
    const currentTaskList = document.getElementById('currentTasksList');
    const incomingTaskList = document.getElementById('incomingTasksList');

    // Clear existing content
    currentTaskList.innerHTML = `
        <p>Current Task</p>
        <hr class="task-separator">
    `;
    incomingTaskList.innerHTML = `
        <p>Incoming Tasks</p>
        <button class="clear-button" onclick="showConfirmWindow()"><b>CLEAR TASK LIST</b></button>
        <hr class="task-separator">
    `;

    // If there are no tasks, show a message
    if (tasks.length === 0) {
        currentTaskList.innerHTML += `
            <div class="no-tasks-message">No current task available</div>
        `;
    } else {
        const currentTask = tasks[0];
        // Create HTML for the current task
        const currentTaskHTML = `
            <div id="task-0" class="current-task-container">
                <div class="task-header">
                    <input type="checkbox" class="task-checkbox" ${currentTask.completed ? 'checked' : ''} onclick="toggleTaskCompletion()">
                    <span class="task-name">${currentTask.name}</span>
                    <div class="task-buttons">
                        <button class="edit-button" ${currentTask.completed ? 'disabled' : ''} onclick="editTask(0)">
                            <img src="assets/images/task-edit-icon.png" alt="Edit">
                        </button>
                        <button class="delete-button" onclick="confirmDeleteTask(0)">
                            <img src="assets/images/task-del-icon.png" alt="Delete">
                        </button>
                    </div>
                </div>
                <div class="pomodoro-count"><span>${currentTask.pomodoros} Pomodoro(s) left</span></div>
            </div>
        `;
        currentTaskList.innerHTML += currentTaskHTML;

        // Toggle checkbox  visibility based on the timer state
        const currentTaskElement = document.querySelector('#currentTasksList .current-task-container');
        const checkbox = currentTaskElement.querySelector('.task-checkbox');
        const deleteButton = currentTaskElement.querySelector('.delete-button');

        // Show/hide based on the running state
        if (isRunning) {
            if (checkbox) checkbox.style.display = 'inline-block';
        } else {
            if (checkbox) checkbox.style.display = 'none';
        }
    }

    // Render remaining tasks in the incoming task list
    if (tasks.length > 1) {
        tasks.slice(1).forEach((task, index) => {
            const taskHTML = `
                <div id="task-${index + 1}" class="incoming-task-container">
                    <div class="task-header">
                        <span class="task-name">${task.name}</span>
                        <div class="task-buttons">
                            <button class="edit-button" ${task.completed ? 'disabled' : ''} onclick="editTask(${index + 1})">
                                <img src="assets/images/task-edit-icon.png" alt="Edit">
                            </button>
                            <button class="delete-button" onclick="confirmDeleteTask(${index + 1})">
                                <img src="assets/images/task-del-icon.png" alt="Delete">
                            </button>
                        </div>
                    </div>
                    <div class="pomodoro-count"><span>${task.pomodoros} Pomodoros</span></div>
                    <hr class="task-separator">
                </div>
            `;
            incomingTaskList.innerHTML += taskHTML;
        });
    } else {
        incomingTaskList.innerHTML += `
            <div class="no-tasks-message">No incoming tasks</div>
        `;
    }
}


function toggleTaskCompletion() {
    pomodoroCount = 0;
    window.endtimeLeft = workInterval - timeLeft;
    const currentTask = tasks[0];
    const currentTaskElement = document.querySelector('#currentTasksList .current-task-container');
    const taskNameElement = currentTaskElement.querySelector('.task-name');
    const pomodoroCountElement = currentTaskElement.querySelector('.pomodoro-count');
    const deleteButtonImage = currentTaskElement.querySelector('.delete-button img');
    const editButtonImage = currentTaskElement.querySelector('.edit-button img');
    const checkbox = currentTaskElement.querySelector('.task-checkbox');  // Target checkbox

    // Show confirmation window when attempting to mark the task as completed
    if (!currentTask.completed) {


        document.getElementById('confirmWindow4').style.display = 'block'; // Show the confirmation window

        // Handle the confirmation response
        document.getElementById('confirmCompleteTaskButton').onclick = function () {
            toggleTimer();
            // Directly modify the checkbox style for completion
            checkbox.style.backgroundColor = 'rgba(231, 143, 129, 1)';  // Completed background color
            checkbox.style.border = 'none';  // No border when completed

            // Style changes for completed task
            taskNameElement.style.textDecoration = "line-through";
            taskNameElement.style.color = "#737373";
            pomodoroCountElement.style.textDecoration = "line-through";
            pomodoroCountElement.style.color = "#737373";
            deleteButtonImage.style.filter = "grayscale(100%)";
            editButtonImage.style.filter = "grayscale(100%)";

            // Animate task removal and shift task from the list
            requestAnimationFrame(() => {
                setTimeout(() => {
                    mood_type = "end";
                    openMoodDetectionNotice();
                    document.getElementById("mood_type").innerText = "End Mood Detection Notice";
                }, 0);
            });

            closeWindow('confirmWindow4');
            showTaskCompleteNotification(currentTask.name);
        };

            document.getElementById('cancelCompleteTaskButton').onclick = function () {
            // User clicked Cancel to not complete the task
            closeWindow('confirmWindow4');

            // Remove 'active' class if the task was being marked as active
            currentTaskElement.classList.remove('active'); // Assuming this class is used to show "active" styling

            // Reset checkbox state
            const checkbox = currentTaskElement.querySelector('.task-checkbox');

            // Reset the background color and border
            checkbox.style.backgroundColor = '';  // Reset the checkbox background color
            checkbox.style.border = '';  // Reset the border

            // Reset the checked state of the checkbox
            checkbox.checked = false; // Uncheck the checkbox

            // Ensure styles are reset for :checked and :hover states
            checkbox.classList.remove('task-checkbox:checked', 'task-checkbox:hover');
        };


    } else {
        // Restore styles for incomplete task
        taskNameElement.style.textDecoration = "none";
        taskNameElement.style.color = "#000000";
        currentTaskElement.style.opacity = "1";

        // Re-render tasks to show the incomplete task
        renderTasks();
    }
}


function editTask(index) {
    // Prevent editing if another task is being edited
    if (currentlyEditingIndex !== null && currentlyEditingIndex !== index) {
        document.getElementById('confirmWindow3').style.display = 'block';  
        return;
    }

    const taskElement = document.getElementById(`task-${index}`);  
    const taskNameElement = taskElement.querySelector('.task-name');
    const oldName = taskNameElement.textContent;

    // Make the task name editable
    taskNameElement.innerHTML = `<input type="text" value="${oldName}" class="task-edit-input" />`;

    const inputField = taskNameElement.querySelector('input');
    inputField.focus();
    inputField.setSelectionRange(inputField.value.length, inputField.value.length);

    // Listen for Enter key press to save
    inputField.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            saveTask(index);
        }
    });

    // Change the buttons to save and cancel
    const taskButtons = taskElement.querySelector('.task-buttons');
    taskButtons.innerHTML = `
        <button class="save-task-button" onclick="saveTask(${index})">
            <img src="assets/images/save-task-icon.png" alt="Save">
        </button>
        <button class="cancel-edit-button" onclick="cancelEditTask(${index}, '${oldName}')">
            <img src="assets/images/cancel-edit-icon.png" alt="Cancel">
        </button>
    `;

    currentlyEditingIndex = index; 
}

//YES
function saveTask(index) {
    const task = tasks[index];
    const taskElement = document.getElementById(`task-${index}`);
    const taskNameElement = taskElement.querySelector('.task-name');
    const inputField = taskNameElement.querySelector('input');
    const newName = inputField.value.trim(); // Trim to remove leading/trailing spaces

    // Validate input: prevent empty or whitespace-only names
    if (newName === '') {
        showTaskEmpty();
        inputField.focus()
        return;
    }

    // Update task name
    task.name = newName;

    // Save the Edited Name to DB
    const formData = new FormData();
    formData.append('task_id', tasks[index].task_id);
    formData.append('task_description', newName);
    fetch('./assets/php/renameTask.php', {
        method: 'POST',
        body: formData
    });

    renderTasks();
    showNewTaskSaved();

    currentlyEditingIndex = null;
}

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
        
        // Reset the editing state
        currentlyEditingIndex = null;
        
        // Ensure taskElement is available
        const taskElement = document.getElementById(`task-${index}`);
        if (taskElement) {
            const taskNameElement = taskElement.querySelector('.task-name');

            if (taskNameElement) {
                // focus on the input field again
                const inputField = taskNameElement.querySelector('input');
                if (inputField) {
                    inputField.focus();
                    inputField.setSelectionRange(inputField.value.length, inputField.value.length);
                }
            }
        }
    };
}

function handleClickOutsideEditing(event) {
    // Check if the click is inside the current task or incoming task container
    const isClickInsideTask = event.target.closest('.current-task-container') || event.target.closest('.incoming-task-container');
    const isClickInsideModal = event.target.closest('.modal');
    const isEditButtonClick = event.target.closest('.edit-button');
    const isClickInsideEditingInput = event.target.closest('.task-edit-input');
    const isFunctionalElement = event.target.closest('.add-task-button') || event.target.closest('.save-task-button') || event.target.closest('.cancel-task-button');

    // Only proceed if currently editing a task
    if (currentlyEditingIndex !== null && !isClickInsideTask && !isClickInsideModal && !isEditButtonClick && !isClickInsideEditingInput && !isFunctionalElement) {
        // Find the task being edited
        const task = tasks[currentlyEditingIndex];
        const oldName = task.name;

        // Set the original task name
        originalTaskName = oldName;

        // Show the confirmation window to handle unsaved changes
        document.getElementById('confirmWindow3').style.display = 'block';

        // Handle confirming unsaved changes
        document.getElementById('confirmUnsavedChangesButton').onclick = function() {
            // Revert to old task name
            task.name = oldName;
            closeWindow('confirmWindow3');
            renderTasks();
            // Reset editing state
            currentlyEditingIndex = null;
        };

        // Handle canceling unsaved changes
        document.getElementById('cancelUnsavedChangesButton').onclick = function() {
            closeWindow('confirmWindow3');

            // Ensure taskElement is available before focusing on input field
            const taskElement = document.getElementById(`task-${currentlyEditingIndex}`);
            if (taskElement) {
                const taskNameElement = taskElement.querySelector('.task-name');

                if (taskNameElement) {
                    // Focus on the input field again before resetting the index
                    const inputField = taskNameElement.querySelector('input');
                    if (inputField) {
                        inputField.focus();
                        inputField.setSelectionRange(inputField.value.length, inputField.value.length);
                    }
                }
            }

            // Reset the editing state after focusing and closing window
            currentlyEditingIndex = null;
        };
    }
}



function confirmDeleteTask(index) {
    document.getElementById('confirmWindow').style.display = 'block'; 
    const confirmDeleteButton = document.getElementById('confirmDeleteButton');
    
    confirmDeleteButton.onclick = function() {
        deleteTask(index);
    };
}

function deleteTask(index) {
    pomodoroCount = 0;
    //Delete task for database
    const formData = new FormData();
    formData.append('task_id', tasks[index].task_id);

    fetch('./assets/php/deleteTask.php', {
        method: 'POST',
        body: formData
    })
    // .then(response => response.text())
    // .then(result => console.log('Success:', result))
    // .catch(error => console.error('Error:', error));

    // Remove the task from the tasks array
    tasks.splice(index, 1);

    // Re-render the tasks list
    renderTasks();

    // Reset the timer and related UI elements
    clearInterval(timer); // Stop the timer
    timer = null; // Reset the timer variable
    timeLeft = workInterval; // Reset to default work interval
    currentMode = 'pomodoro'; // Reset the current timer state
    updateTimerDisplay(); // Update the UI with the reset timer
    document.querySelector('.start-button').textContent = 'START'; // Reset the start button text
    document.querySelector('.cancel-button').style.display = 'none'; // Hide the cancel button
    isRunning = false; // Set the timer state to not running
    autoActivateMenuItem('.menu-item:nth-child(1)');

    // Close the confirmation window (if it's open)
    closeWindow('confirmWindow');  
}


function showConfirmWindow() {
    if (tasks.length > 1) {
        document.getElementById('confirmWindow2').style.display = 'block';  
    } else {
        showNoTasksToClear();
    }
}

function showNoTasksToClear() {
    const notification = document.createElement('div');
    notification.classList.add('no-tasks-to-clear-notification');
    notification.innerHTML = '<p>There are no tasks to clear!</p>';
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 3000);
}

function showNewTaskSaved() {
    const notification = document.createElement('div');
    notification.classList.add('new-task-name-saved-notification');
    notification.innerHTML = '<p>Task name saved successfully!</p>';
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 3000);
}

function showTaskEmpty() {
    const notification = document.createElement('div');
    notification.classList.add('task-empty-notification');
    notification.innerHTML = '<p>Task name cannot be empty or only spaces. Please enter a valid task name.</p>';
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 3000);
}

function confirmClearTaskList() {
    clearTaskList();
    closeWindow('confirmWindow2');
}

function clearTaskList() {
    const clearedData = tasks.slice(1); // Skip the first task
    const taskIds = clearedData.map(task => task.task_id); // Extract task IDs

    // Delete multiple tasks in the database
    const formData = new FormData();
    formData.append('task_ids', JSON.stringify(taskIds));
    
    fetch('./assets/php/clearTask.php', {
        method: 'POST',
        body: formData
    })
    // .then(response => response.text())
    // .then(result => console.log('Success:', result))
    // .catch(error => console.error('Error:', error));

    tasks = [tasks[0]];  
    renderTasks();
}


function closeWindow(windowId) {
    document.getElementById(windowId).style.display = 'none';
}



//Back End JS For Data Retrieval
function fetchTasks() {
    // Request will automatically use session-based user_id on the PHP server-side
    fetch('./assets/php/loadTask.php')
    .then(response => response.text())  // Change to response.text() for raw response
    .then(data => {
        try {
            const jsonData = JSON.parse(data);  // Try to parse the data as JSON
            tasks = jsonData;
            renderTasks();  // Re-render tasks after loading
        } catch (error) {
            console.error('Error parsing JSON:', error);
        }
    })
    .catch(error => {
        console.error('Error loading tasks:', error);
    });
}



//Start Button Script
async function startScript() {
    // Get the button element by ID
    const startButton = document.getElementById('startButton');

    // Retrieve the text inside the button
    const buttonText = startButton.textContent;

    // Check the mood state
    const mood_state = await checkMoodState(); // Wait for the asynchronous function

    // If there are no tasks, show a message
    if (tasks.length === 0) {
        showNoTaskNotification();
    } else if (buttonText === 'RESUME' || buttonText === 'PAUSE') {
        // Pause and Resume
        toggleTimer();
    } else if (mood_state === true && tasks[0].pomodoros != 0) {
        mood_type = "retake";
        openRetakeMoodDetectionNotice();
    } else if (isRunning === false && buttonText === 'START' && tasks[0].pomodoros != 0) {
        // Record Mood
        const currentTask = tasks[0];
        mood_type = "start";
        openMoodDetectionNotice();
        document.getElementById("mood_type").innerText = "Start Mood Detection Notice";
    } else if(mood_state === true && tasks[0].pomodoros == 0){
        mood_type = "end";
        openMoodDetectionNotice();
        document.getElementById("mood_type").innerText = "End Mood Detection Notice";
    }
}

// Backend JS for Data Retrieval
async function checkMoodState() {
    try {
        const response = await fetch('./assets/php/retakeCheck.php'); // Wait for the fetch to complete
        const data = await response.text(); // Get the raw response
        const jsonData = JSON.parse(data); // Parse the JSON

        // Check if `start_mood_id` exists
        return jsonData[0].start_mood_id != null;
    } catch (error) {
        return false; // Default to false if there's an error
    }
}


function openRetakeMoodDetectionNotice() {
    const moodRetakeWindow = document.getElementById('moodRetakeContainer');
    if (moodRetakeWindow) moodRetakeWindow.style.display = 'flex'; // Show mood detection notice
  }