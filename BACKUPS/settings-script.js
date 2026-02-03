document.addEventListener("DOMContentLoaded", function () {
    loadSettings();

    const workIntervalSelect = document.getElementById('work-interval');
    const shortBreakSelect = document.getElementById('short-break');
    const longBreakSelect = document.getElementById('long-break');
    const themeBoxes = document.querySelectorAll('.color-box');
    const applyButton = document.querySelector('.apply-changes-btn');
    const resetButton = document.querySelector('.reset-changes-btn');
    const defaultTheme = 'theme-3';
    let selectedTheme = localStorage.getItem('selectedTheme') || defaultTheme;


    // Function to load settings from the server
    function loadSettings() {

        fetch('./assets/php/settings.php', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        })
            .then(response => {
                if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
                return response.json();
            })
            .then(result => {
                if (result.success) {
                    const { work_interval, short_break, long_break, theme_id } = result.setting;
                    workIntervalSelect.value = work_interval || 25;
                    shortBreakSelect.value = short_break || 5;
                    longBreakSelect.value = long_break || 15;
                    selectedTheme = `theme-${theme_id}` || defaultTheme;
                    applyTheme(selectedTheme);

                    // For Apply Data
                    const savedWorkInterval = work_interval || defaultWorkInterval;
                    const savedShortBreak = short_break || defaultShortBreak;
                    const savedLongBreak = long_break || defaultLongBreak;
                    
                    workInterval = savedWorkInterval * 60;
                    shortBreak = savedShortBreak * 60;
                    longBreak = savedLongBreak * 60;
                    
                    if (currentMode === 'pomodoro') {
                        timeLeft = workInterval;
                    } else if (currentMode === 'short-break') {
                        timeLeft = shortBreak;
                    } else if (currentMode === 'long-break') {
                        timeLeft = longBreak;
                    }
                    updateTimerDisplay();

                } else {
                    // console.error('Failed to load settings:', result.message);
                }
            })
            // .catch(error =>);
    }
    
    // Save or reset settings
    function applySettings(action) {
        // Get the button element by ID
        const startButton = document.getElementById('startButton');

        // Retrieve the text inside the button
        const buttonText = startButton.textContent;
        if(isRunning == true || buttonText === 'RESUME'){
            showConflictNotification(); 
            return;
        }
        const data = {
            workInterval: action === 'apply' ? parseFloat(workIntervalSelect.value) : 25,
            shortBreak: action === 'apply' ? parseFloat(shortBreakSelect.value) : 5,
            longBreak: action === 'apply' ? parseFloat(longBreakSelect.value) : 15,
            selectedTheme: action === 'apply' ? selectedTheme : defaultTheme,
        };

    
        fetch('./assets/php/settings.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        })
            .then(response => {
                if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
                return response.json();
            })
            .then(result => {
                if (result.success) {
                    // console.log(action === 'apply' ? 'Settings saved successfully.' : 'Settings reset successfully.');
                    if (action === 'apply') showUpdatedSuccessfully();
                    else showResetSuccessfully();
                } else {
                    // console.error('Failed to save/reset settings:', result.message);
                }
            })
            // .catch(error => console.error('Error saving/resetting settings:', error));

            loadSettings();
    }

    // Function to apply theme
    function applyTheme(theme) {
        const bodyStyleMap = {
            'theme-1': "linear-gradient(to bottom, #ffcfb3, #b7e0ff)",
            'theme-2': "linear-gradient(to left, #ffcfb3, #fff5cd)",
            'theme-3': "linear-gradient(to bottom, #b7e0ff, #fff5cd)",
            'theme-4': "linear-gradient(to bottom, #e78f81, #b7e0ff)",
            'theme-5': "radial-gradient(circle, #f8b3b6, #b8e0ff)"
        };
        document.body.style.background = bodyStyleMap[theme];
        themeBoxes.forEach(box => box.classList.remove('selected'));
        const activeBox = document.querySelector(`.color-box.${theme}`);
        if (activeBox) activeBox.classList.add('selected');
    }

    // Event listeners
    applyButton.addEventListener('click', function () {
        applySettings('apply');
    });

    resetButton.addEventListener('click', function () {
        applySettings('reset');
    });

    function changeTheme(theme) {
    selectedTheme = theme; // Update the selected theme
    // Temporarily highlight the selected theme box
    themeBoxes.forEach(box => box.classList.remove('selected'));
    const activeBox = document.querySelector(`.color-box.${theme}`);
    if (activeBox) activeBox.classList.add('selected');
    }
    // click event listeners to the theme boxes
    themeBoxes.forEach(box => {
        box.addEventListener('click', function () {
            const themeClass = this.classList[1];  
            changeTheme(themeClass);  
        });
    });
});

// Notification functions
function showUpdatedSuccessfully() {
    const notification = document.createElement('div');
    notification.classList.add('updated-successfully-notification');
    notification.innerHTML = `<p>Settings updated successfully!</p>`;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

function showResetSuccessfully() {
    const notification = document.createElement('div');
    notification.classList.add('reset-successfully-notification');
    notification.innerHTML = `<p>Settings have been reset to default!</p>`;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}


function showConflictNotification() {
    const notification = document.createElement('div');
    notification.classList.add('conflict-notification');
    notification.innerHTML = `<p>Cannot Apply or Reset settings. Please finish the task first to avoid conflicts.</p>`;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 5000);
}

