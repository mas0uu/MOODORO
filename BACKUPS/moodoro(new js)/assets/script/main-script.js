let timer;
let isRunning = false;
let timeLeft;
let currentMode = 'pomodoro'; // Tracks the current timer type (Pomodoro or Break)

// in seconds
let workInterval = 0.15 * 60; 
let shortBreak = 0.05 * 60; 
let longBreak = 0.1 * 60; 
let pomodoroCount = 0; 

// const defaultWorkInterval = 0.15; // 25 minutes
// const defaultShortBreak = 0.05;   // 5 minutes
// const defaultLongBreak = 0.1;   // 15 minutes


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

    if (!tasks.length || !tasks[0]) {
        showNoTaskNotification();
        return;
    }

    if (isRunning) {
        // Pause the timer
        clearInterval(timer);
        startButton.textContent = 'RESUME';
        isRunning = false;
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
        cancelButton.style.display = 'inline-block';
        isRunning = true;
    }

    renderTasks(); // Update tasks to reflect the timer state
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

        if (checkbox && deleteButton) {
            checkbox.style.display = 'none';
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

    if (currentMode === 'pomodoro') {
        currentTask.pomodoros--; // Decrease Pomodoros left for the task
        //Update task for database
        const formData = new FormData();
        formData.append('task_id', currentTask.task_id);
        formData.append('pomodoro_count', currentTask.pomodoros);
        formData.append('time_taken', workInterval);
        
        fetch('./assets/php/pomodoroCycle.php', {
            method: 'POST',
            body: formData
        })
        // .then(response => response.text())
        // .then(result => console.log('Success:', result))
        // .catch(error => console.error('Error:', error));


        pomodoroCount++; // Increment global Pomodoro count
        renderTasks(); // Update task list UI

        // If task is complete
        if (currentTask.pomodoros === 0) {
            showTaskCompleteNotification(currentTask.name);
            const audio = new Audio('assets/sounds/sound-end.mp3');
            audio.play();  
            mood_type = "end";
            openMoodDetectionNotice();
            document.getElementById("mood_type").innerText = "End Mood Detection Notice";
            // tasks.shift(); // Remove the task
            // renderTasks();
            pomodoroCount = 0;
            // Stop the timer and prevent automatic restart of the next task
            clearInterval(timer); // Stop the timer
            isRunning = false;
            updateTimerDisplay();
            startButton.textContent = 'START'; // Change button text back to "Start"
            cancelButton.style.display = 'none'; // Hide cancel button

            if (!tasks.length) { 
                // No more tasks, exit
                timeLeft = workInterval; // Reset to default work interval
                currentMode = 'pomodoro';
                updateTimerDisplay();
                return;
            }

            // Prepare for the next task, but don't start it automatically
            timeLeft = workInterval;
            currentMode = 'pomodoro';
            updateTimerDisplay();
            return; // Stop here, wait for the user to start the next task manually
        } else {
            // Schedule the next break (after Pomodoro)
            if (pomodoroCount % 4 === 0 && currentTask.pomodoros > 0) {
                // Long break only after every 4th Pomodoro
                const audio = new Audio('assets/sounds/sound-transition.mp3');
                audio.play();  
                window.endtimeLeft = 0;
                timeLeft = longBreak;
                currentMode = 'long-break';
                showTaskBreakNotification();
                autoActivateMenuItem('.menu-item:nth-child(3)'); // Long break
            } else if (currentTask.pomodoros > 0) {
                // Otherwise, schedule a short break
                const audio = new Audio('assets/sounds/sound-transition.mp3');
                audio.play();  
                window.endtimeLeft = 0;
                timeLeft = shortBreak;
                currentMode = 'short-break';
                showTaskBreakNotification();
                autoActivateMenuItem('.menu-item:nth-child(2)'); // Short break
            }
        }

    } else if (currentMode === 'short-break' || currentMode === 'long-break') {
        // Always return to a Pomodoro after a break
        const audio = new Audio('assets/sounds/sound-transition.mp3');
        audio.play();  
        timeLeft = workInterval;
        currentMode = 'pomodoro';
        autoActivateMenuItem('.menu-item:nth-child(1)'); // Activate Pomodoro menu item
    }

    // Restart the timer for the next session
    updateTimerDisplay();
    clearInterval(timer); // Clear any previous intervals
    timer = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateTimerDisplay();
        } else {
            clearInterval(timer);
            handlePomodoroCycle(); // Transition to the next session
        }
    }, 1000);

    startButton.textContent = 'PAUSE'; // Update button text
    cancelButton.style.display = 'inline-block'; // Show cancel button
    isRunning = true; // Mark the timer as running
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

// Mood Detection
function openMoodDetectionNotice() {
    const moodDNWindow = document.getElementById('moodDNContainer');
    if (moodDNWindow) moodDNWindow.style.display = 'flex'; // Show mood detection notice
}

// Universal Click Listener for Modals
window.onclick = function(event) {
    const modals = document.querySelectorAll('.window');

    modals.forEach(modal => {
        const content = modal.querySelector('.window-content');
        const isUserWindow = modal.id === 'userWindow';

        // If the user clicked outside the content and it's the user window, close it
        if (isUserWindow && event.target === modal) {
            modal.style.display = "none";
        } else if (!isUserWindow && event.target === modal) {
            // For other modals, prevent accidental closure
            event.stopPropagation();
        }
    });
};

//Redundant Code - Check nyo nalang if need pa
// function resetTimerSettings() {
//     workInterval = defaultWorkInterval * 60;
//     shortBreak = defaultShortBreak * 60;
//     longBreak = defaultLongBreak * 60;

//     // Update the timer display immediately
//     timeLeft = workInterval;
//     currentMode = 'pomodoro';  // Reset mode to 'pomodoro'
//     updateTimerDisplay();

//     // Save the default values to localStorage
//     localStorage.setItem('workInterval', defaultWorkInterval);
//     localStorage.setItem('shortBreak', defaultShortBreak);
//     localStorage.setItem('longBreak', defaultLongBreak);
// }
// // Apply or reset timer settings
// function applySettings(action) {
//     if (action === 'apply') {
//         const savedWorkInterval = parseFloat(localStorage.getItem('workInterval')) || defaultWorkInterval;
//         const savedShortBreak = parseFloat(localStorage.getItem('shortBreak')) || defaultShortBreak;
//         const savedLongBreak = parseFloat(localStorage.getItem('longBreak')) || defaultLongBreak;

//         workInterval = savedWorkInterval * 60;
//         shortBreak = savedShortBreak * 60;
//         longBreak = savedLongBreak * 60;

//         if (currentMode === 'pomodoro') {
//             timeLeft = workInterval;
//         } else if (currentMode === 'short-break') {
//             timeLeft = shortBreak;
//         } else if (currentMode === 'long-break') {
//             timeLeft = longBreak;
//         }
//         updateTimerDisplay();
//     } else if (action === 'reset') {
//         workInterval = defaultWorkInterval * 60;
//         shortBreak = defaultShortBreak * 60;
//         longBreak = defaultLongBreak * 60;

//         localStorage.setItem('workInterval', defaultWorkInterval);
//         localStorage.setItem('shortBreak', defaultShortBreak);
//         localStorage.setItem('longBreak', defaultLongBreak);

//         timeLeft = workInterval;
//         currentMode = 'pomodoro';
//         updateTimerDisplay();
//     }
// }

// // Add event listeners for Apply and Reset buttons
// document.addEventListener("DOMContentLoaded", function () {
//     const applyButton = document.querySelector('.apply-changes-btn');
//     const resetButton = document.querySelector('.reset-changes-btn');

//     if (applyButton) {
//         applyButton.addEventListener('click', function () {
//             applySettings('apply');
//         });
//     }

//     if (resetButton) {
//         resetButton.addEventListener('click', function () {
//             applySettings('reset');
//         });
//     }
// });
