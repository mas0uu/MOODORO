let timer;
let isRunning = false;
let timeLeft;
let currentMode = 'pomodoro'; // Tracks the current timer type (Pomodoro or Break)

// in seconds
let workInterval = 0.05 * 60; 
let shortBreak = 0.05 * 60; 
let longBreak = 0.05 * 60; 
let pomodoroCount = 0; 


// Function to update the displayed timer
function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    const timerDisplay = document.getElementById('timer');
    if (timerDisplay) {
        timerDisplay.innerText = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
}

// Initialize the timer with the current work interval
function initializeTimer() {
    timeLeft = workInterval;
    currentMode = 'pomodoro'; // Start with Pomodoro
    updateTimerDisplay();
}

function toggleTimer() {
    const startButton = document.querySelector('.start-button');
    const cancelButton = document.querySelector('.cancel-button');

    // Check if there is a current task
    if (!tasks.length || !tasks[0]) {
        showNoTaskNotification();
        return;
    }

    const currentTaskElement = document.querySelector('#currentTasksList .current-task-container');
    const checkbox = currentTaskElement.querySelector('.task-checkbox');
    const deleteButton = currentTaskElement.querySelector('.delete-button');

    if (isRunning) {
        // Pause the timer
        clearInterval(timer);
        startButton.textContent = 'RESUME';
        isRunning = false;

        // Show checkbox and delete button when timer is paused
        checkbox.style.display = 'inline-block';
        deleteButton.style.display = 'inline-block';
    } else {
        // Start or resume the timer
        timer = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                updateTimerDisplay();
            } else {
                clearInterval(timer);
                handlePomodoroCycle();
            }
        }, 1000);

        startButton.textContent = 'PAUSE';
        cancelButton.style.display = 'inline-block'; // Show cancel button
        isRunning = true;

        // Hide checkbox and delete button when timer is running
        checkbox.style.display = 'none';
        deleteButton.style.display = 'none';
    }
}

function cancelTimer() {
    clearInterval(timer); // Stop the timer
    timeLeft = workInterval; // Reset to default time
    currentMode = 'pomodoro'; // Reset to Pomodoro
    updateTimerDisplay();
    document.querySelector('.start-button').textContent = 'START';
    document.querySelector('.cancel-button').style.display = 'none'; // Hide cancel button
    isRunning = false;
    autoActivateMenuItem('.menu-item:nth-child(1)');

    // Ensure these elements are accessed correctly
    const currentTaskElement = document.querySelector('#currentTasksList .current-task-container');
    if (currentTaskElement) {
        const checkbox = currentTaskElement.querySelector('.task-checkbox');
        const deleteButton = currentTaskElement.querySelector('.delete-button');

        if (checkbox && deleteButton) {
            checkbox.style.display = 'inline-block';
            deleteButton.style.display = 'inline-block';
        }
    }
}


function handlePomodoroCycle() {
    const startButton = document.querySelector('.start-button');
    const cancelButton = document.querySelector('.cancel-button');
    const currentTask = tasks[0]; // Get the current task

    if (!currentTask) return; // Exit if there's no current task

    const currentTaskElement = document.querySelector('#currentTasksList .current-task-container');
    const checkbox = currentTaskElement.querySelector('.task-checkbox');
    const deleteButton = currentTaskElement.querySelector('.delete-button');

    // When a Pomodoro cycle finishes
    if (currentMode === 'pomodoro') {
        currentTask.pomodoros--;  // Decrease the Pomodoros left for the task
        pomodoroCount++;  // Increment global Pomodoro count

        renderTasks();  // Re-render tasks to update the UI

        // Check if it's time for a long break (every 4th Pomodoro)
        if (pomodoroCount % 4 === 0) {
            timeLeft = longBreak;
            currentMode = 'long-break';
            showTaskBreakNotification();
            autoActivateMenuItem('.menu-item:nth-child(3)'); // Activate long break menu item
        } else {
            // Otherwise, short break
            timeLeft = shortBreak;
            currentMode = 'short-break';
            showTaskBreakNotification();
            autoActivateMenuItem('.menu-item:nth-child(2)'); // Activate short break menu item
        }
    } else if (currentMode === 'short-break' || currentMode === 'long-break') {
        // If we're on a break, check if the task is complete (no Pomodoros left)
        if (currentTask.pomodoros <= 0) {
            showTaskCompleteNotification(currentTask.name);  // Show task completion notification
            mood_type = "end";
            openMoodDetectionNotice();
            clearInterval(timer);  // Stop the timer
            isRunning = false;  // Set running flag to false

            // If there are no tasks left, reset everything
            if (!tasks.length) {
                initializeTimer();
                startButton.textContent = 'START';
                cancelButton.style.display = 'none';  // Hide cancel button

                // Show checkbox and delete button after task completion
                const taskElements = document.querySelectorAll('.current-task-container');
                taskElements.forEach(taskElement => {
                    const checkbox = taskElement.querySelector('.task-checkbox');
                    const deleteButton = taskElement.querySelector('.delete-button');
                    if (checkbox && deleteButton) {
                        checkbox.style.display = 'inline-block';
                        deleteButton.style.display = 'inline-block';
                    }
                });
                autoActivateMenuItem('.menu-item:nth-child(1)'); // Activate Pomodoro menu item
                return;
            }

            // Reset the timer to the Pomodoro work interval and prepare for the next task
            timeLeft = workInterval;  // Reset to the Pomodoro work interval
            currentMode = 'pomodoro';  // Set timer type back to 'pomodoro'
            
            // Update the timer display immediately
            updateTimerDisplay(); // Make sure to update the display
            startButton.textContent = 'START';  // Set the button text to 'START'
            cancelButton.style.display = 'none';  // Hide the cancel button
            
            // Show checkbox and delete button for the next task
            const nextTaskElement = document.querySelector('#currentTasksList .current-task-container');
            if (nextTaskElement) {
                const checkbox = nextTaskElement.querySelector('.task-checkbox');
                const deleteButton = nextTaskElement.querySelector('.delete-button');
                if (checkbox && deleteButton) {
                    checkbox.style.display = 'inline-block';
                    deleteButton.style.display = 'inline-block';
                }
            }

            autoActivateMenuItem('.menu-item:nth-child(1)');  // Activate Pomodoro menu item
            return;
        }

        // Reset the timer to the work interval and go back to Pomodoro (if there are still Pomodoros left)
        timeLeft = workInterval;
        currentMode = 'pomodoro';
        autoActivateMenuItem('.menu-item:nth-child(1)');  // Activate Pomodoro menu item
    }

    updateTimerDisplay(); // Update the timer display
    startButton.textContent = 'START';  // Set button to 'START'
    cancelButton.style.display = 'none';  // Hide cancel button
    isRunning = false;
    toggleTimer();
}



// Show task completion notification
function showTaskCompleteNotification(taskName) {
    const notification = document.createElement('div');
    notification.classList.add('task-complete-notification');
    notification.innerHTML = `<p>Task "${taskName}" is checked off the list!</p>`;

    document.body.appendChild(notification);

    // Automatically hide the notification after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Show task break notification
function showTaskBreakNotification() {
    const notification = document.createElement('div');
    notification.classList.add('task-break-notification');
    notification.innerHTML = `<p>Time for a break!</p>`;

    document.body.appendChild(notification);

    // Automatically hide the notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Show notification if there are no tasks available
function showNoTaskNotification() {
    const notification = document.createElement('div');
    notification.classList.add('no-task-notification');
    notification.innerHTML = `No task available. Please add a task to start the timer.</p>`;

    document.body.appendChild(notification);

    // Automatically hide the notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Function to programmatically trigger menu changes
function autoActivateMenuItem(menuItemSelector) {
    const menuItem = document.querySelector(menuItemSelector);
    if (menuItem) {
        menuItem.click();
        menuItem.setAttribute('data-clickable', 'false'); // Reset to prevent manual clicks
    }

    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => item.classList.remove('active'));
    menuItem.classList.add('active');
}

document.addEventListener("DOMContentLoaded", function () {
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => item.setAttribute('data-clickable', 'false')); // Disable manual clicks

    initializeTimer();

    const pomodoroDefault = document.querySelector('.menu-item:nth-child(1)');
    if (pomodoroDefault) {
        autoActivateMenuItem('.menu-item:nth-child(1)');
    }
});


function openWindow(windowId) {
    const modal = document.getElementById(windowId);
    if (modal) {
        modal.style.display = "block";
        document.body.classList.add('no-scroll');
    }
}

function closeWindow(windowId) {
    const modal = document.getElementById(windowId);
    if (modal) {
        modal.style.display = "none";
        document.body.classList.remove('no-scroll'); 
    }
}
