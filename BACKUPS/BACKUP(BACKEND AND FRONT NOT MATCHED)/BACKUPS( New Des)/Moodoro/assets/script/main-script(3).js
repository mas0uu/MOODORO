let timer;
let isRunning = false;
let timeLeft;
let workInterval = 25 * 60; // Default to 25 minutes
let shortBreak = 5 * 60; // Default to 5 minutes
let longBreak = 15 * 60; // Default to 15 minutes
let currentMode = 'POMODORO';

    // Update the timer display
function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    document.getElementById('timer').innerText = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function getSettings() {
    const workInterval = document.getElementById('work-interval').value * 60;
    const shortBreak = document.getElementById('short-break').value * 60;
    const longBreak = document.getElementById('long-break').value * 60;
    return { workInterval, shortBreak, longBreak };
}
// Change work interval from settings
document.getElementById('work-interval').addEventListener('change', function() {
    workInterval = parseInt(this.value) * 60;
    timeLeft = workInterval;
    updateTimerDisplay();
});
// Change short break from settings
document.getElementById('short-break').addEventListener('change', function() {
    shortBreak = parseInt(this.value) * 60;
    timeLeft = shortBreak;
});

// Change long break from settings
document.getElementById('long-break').addEventListener('change', function() {
    longBreak = parseInt(this.value) * 60;
    timeLeft = longBreak;
});

// Initialize the timer display
updateTimerDisplay();

function activateMenuItem(event, duration) {
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => item.classList.remove('active'));
    event.currentTarget.classList.add('active');
    timeLeft = duration;
    updateTimerDisplay();
    clearInterval(timer);
    isRunning = false;
    document.querySelector('.start-button').textContent = 'START';
    document.querySelector('.cancel-button').style.display = 'none'; // Hide cancel button
}

function toggleTimer() {
    const startButton = document.querySelector('.start-button');
    const cancelButton = document.querySelector('.cancel-button');
    
    if (isRunning) {
        // Pause timer
        clearInterval(timer);
        startButton.textContent = 'RESUME';
        isRunning = false;

    } else {
        // Start or resume timer
        timer = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                updateTimerDisplay();
            } else {
                clearInterval(timer);
                alert('Time is up!');
                startButton.textContent = 'START';
                cancelButton.style.display = 'none'; // Hide cancel button
                isRunning = false;
            }
        }, 1000);
        startButton.textContent = 'PAUSE';
        cancelButton.style.display = 'inline-block'; // Show cancel button
        isRunning = true;
    }
}

function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
        
        if (timeLeft > 0) {
            timeLeft--;
            updateTimerDisplay();
        } else {
            clearInterval(timer);
            alert('Time is up!');
        }
    }, 1000);
}

function cancelTimer() {
    clearInterval(timer); // Stop the timer
    timeLeft = 25 * 60; // Reset to default time
    updateTimerDisplay();
    document.querySelector('.start-button').textContent = 'START';
    document.querySelector('.cancel-button').style.display = 'none'; // Hide cancel button
    isRunning = false;
}


function setButtonStates(startText, showCancel) {
    document.querySelector('.start-button').textContent = startText;
    document.querySelector('.cancel-button').style.display = showCancel ? 'inline-block' : 'none';
}

// Settings Functions
function openWindow(windowId) {
    const modal = document.getElementById(windowId);
    if (modal) {
        modal.style.display = "block";
        document.body.classList.add('no-scroll'); // Disable background scrolling
    }
}

function closeWindow(windowId) {
    const modal = document.getElementById(windowId);
    if (modal) {
        modal.style.display = "none";
        document.body.classList.remove('no-scroll'); // Re-enable background scrolling
    }
}

function toggleConfig(configId) {
    // Hide all config sections
    document.querySelectorAll('.config').forEach(config => config.style.display = 'none');

    // Show the selected config section
    const selectedConfig = document.getElementById(configId);
    if (selectedConfig) selectedConfig.style.display = 'block';
}

function toggleActive(button) {
    // Highlight the active settings button
    document.querySelectorAll('.settings-list button').forEach(btn => {
        btn.classList.remove('active');
        const img = btn.querySelector('img');
        if (img) img.src = img.src.replace('-w.png', '-g.png'); // Reset to gray icon
    });

    button.classList.add('active');
    const img = button.querySelector('img');
    if (img) img.src = img.src.replace('-g.png', '-w.png'); // Change to white icon
}

function changeTheme(theme) {
    // Apply the selected theme to the body
    document.body.className = theme;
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



// Initialization
window.onload = function() {
    // Activate the default Pomodoro menu item
    const pomodoroDefault = document.querySelector('.menu-item:nth-child(1)');
    if (pomodoroDefault) {
        pomodoroDefault.click();
    }

    // Activate the first settings button by default
    const timerButton = document.querySelector('.settings-list button:nth-child(1)');
    if (timerButton) {
        toggleActive(timerButton);
        toggleConfig('settingsConfig');
    }
};


