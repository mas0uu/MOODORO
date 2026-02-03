
let timer;
let timeLeft = 25 * 60;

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

function updateTimerDisplay() {
    const timerDisplay = document.getElementById('timer');
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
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

function cancelTimer() {
    clearInterval(timer); // Stop the timer
    timeLeft = 25 * 60; // Reset to default time
    updateTimerDisplay();
    document.querySelector('.start-button').textContent = 'START';
    document.querySelector('.cancel-button').style.display = 'none'; // Hide cancel button
    isRunning = false;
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


function restartTimer() {
    const activeItem = document.querySelector('.menu-item.active');
    
    if (activeItem) {
        const duration = activeItem.onclick.toString().match(/(\d+)/)[0];
        timeLeft = duration * 60;
        updateTimerDisplay();

        if (!isRunning) {
            toggleTimer();
        }
    }
}

//settings window


function openWindow(windowId) {
    document.body.classList.add('no-scroll');
    document.getElementById(windowId).style.display = "block";
}

function closeWindow(windowId) {
    document.body.classList.remove('no-scroll');
    document.getElementById(windowId).style.display = "none";
}

function toggleConfig(configId) {
    document.querySelectorAll('.config').forEach(config => {
        config.style.display = 'none'; // Hide all configs
    });
    const selectedConfig = document.getElementById(configId);
    if (selectedConfig) {
        selectedConfig.style.display = 'block'; // Show selected config
    }
}

//settings

window.onload = function() {
    const pomodoroDefault = document.querySelector('.menu-item:nth-child(1)');
    if (pomodoroDefault) {
        pomodoroDefault.click();
    }
};

function toggleActive(button) {
    const buttons = document.querySelectorAll('.settings-list button');

    buttons.forEach(btn => {
        btn.classList.remove('active');
        const img = btn.querySelector('img');
        if (img) {
            img.src = img.src.replace('-w.png', '-g.png');  
        }
    });

    button.classList.add('active');
    const img = button.querySelector('img');
    if (img) {
        img.src = img.src.replace('-g.png', '-w.png'); // Change to white icon
    }
}

window.onclick = function(event) {
    const modals = document.querySelectorAll('.window');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = "none";
        }
    });
};

 function changeTheme(theme) {
    // Remove all theme classes
    document.body.classList.remove('theme-1', 'theme-2', 'theme-3', 'theme-4', 'theme-5');
    
    // Add the selected theme class
    document.body.classList.add(theme);
}

// click the first item in settings
const timerButton = document.querySelector('.settings-list button:nth-child(1)');
if (timerButton) {
    toggleActive(timerButton);
    toggleConfig('settingsConfig'); 
}



