//for alerts
document.getElementById('applyChangesButton2').addEventListener('click', function() {
    showUpdatedSuccessfully();
    const enableAlerts = document.getElementById('enableAlerts').checked;

    if (enableAlerts) {
        const data = {
            pomodoroStart: document.getElementById('pomodoroStart').checked ? 1 : 0,
            pomodoroEnd: document.getElementById('pomodoroEnd').checked ? 1 : 0,
            taskDue: document.getElementById('taskDue').checked ? 1 : 0,
            breakStart: document.getElementById('breakStart').checked ? 1 : 0,
            breakEnd: document.getElementById('breakEnd').checked ? 1 : 0,
            reminderNotification: document.getElementById('reminderNotification').value * 100, // Convert to seconds
            userId: 1 // Replace with actual user ID
        };

        fetch('alert-settings.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                alert('Settings saved successfully!');
            } else {
                alert('Failed to save settings: ' + (result.message || 'Unknown error.'));
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('An error occurred while saving the settings.');
        });
    } else {
        alert('Enable alerts is turned off. No data was saved.');
    }
});


document.addEventListener("DOMContentLoaded", function () {
    // Timer Settings (Existing Code)
    const timerButton = document.querySelector('.settings-list button:nth-child(1)');
    if (timerButton) {
        toggleActive(timerButton); // Set the active state on the button
        toggleConfig('settingsConfig'); // Show the Pomodoro settings config
    }

    const workIntervalSelect = document.getElementById('work-interval');
    const shortBreakSelect = document.getElementById('short-break');
    const longBreakSelect = document.getElementById('long-break');
    
    // Load settings from localStorage and apply them
    const savedWorkInterval = localStorage.getItem('workInterval');
    const savedShortBreak = localStorage.getItem('shortBreak');
    const savedLongBreak = localStorage.getItem('longBreak');

    if (savedWorkInterval) workIntervalSelect.value = savedWorkInterval;
    if (savedShortBreak) shortBreakSelect.value = savedShortBreak;
    if (savedLongBreak) longBreakSelect.value = savedLongBreak;

    // Apply the timer settings based on user input
    function applyTimerSettings() {
        const newWorkInterval = parseFloat(workIntervalSelect.value);
        const newShortBreak = parseFloat(shortBreakSelect.value);
        const newLongBreak = parseFloat(longBreakSelect.value);

        // Save to localStorage
        localStorage.setItem('workInterval', newWorkInterval);
        localStorage.setItem('shortBreak', newShortBreak);
        localStorage.setItem('longBreak', newLongBreak);
        
        // Call the main function to apply the settings
        window.applyTimerSettings();
    }

    // Reset to default values
    function resetTimerSettings() {
        // Reset dropdowns to default values
        workIntervalSelect.value = 0.15; // Default 25 minutes
        shortBreakSelect.value = 0.05;   // Default 5 minutes
        longBreakSelect.value = 0.1;     // Default 15 minutes

        // Save the default values to localStorage
        localStorage.setItem('workInterval', 0.15);
        localStorage.setItem('shortBreak', 0.05);
        localStorage.setItem('longBreak', 0.1);

        // Call the main function to reset settings
        window.resetTimerSettings();
    }

    // Add listener to "Apply Changes" button
    document.getElementById('applyChangesButton1').addEventListener('click', function () {
        applyTimerSettings();
        showUpdatedSuccessfully();
    });

    // Add listener to "Reset" button (inside Timer settings)
    document.getElementById('resetChangesButton1').addEventListener('click', function () {
        resetTimerSettings();
        showResetSuccessfully(); // Optional: Display reset success notification
    });

    // Visual Style Settings
    const defaultTheme = 'theme-3'; // Default theme
    let selectedTheme = localStorage.getItem('selectedTheme') || defaultTheme; // Retrieve saved theme or default

    const themeBoxes = document.querySelectorAll('.color-box'); // All theme boxes
    const applyButton = document.getElementById('applyChangesButton4');
    const resetButton = document.getElementById('resetChangesButton4');

    // Apply the theme on page load
    applyTheme(selectedTheme);

    // Function to apply a theme to the page
    function applyTheme(theme) {
        const bodyStyleMap = {
            'theme-1': "linear-gradient(to bottom, #ffcfb3, #b7e0ff)",
            'theme-2': "linear-gradient(to left, #ffcfb3, #fff5cd)",
            'theme-3': "linear-gradient(to bottom, #b7e0ff, #fff5cd)",
            'theme-4': "linear-gradient(to bottom, #e78f81, #b7e0ff)",
            'theme-5': "radial-gradient(circle, #f8b3b6, #b8e0ff)"
        };

        // Apply the background style to the body
        document.body.style.background = bodyStyleMap[theme];

        // Update the "selected" class for the theme boxes
        themeBoxes.forEach(box => box.classList.remove('selected'));
        const activeBox = document.querySelector(`.color-box.${theme}`);
        if (activeBox) activeBox.classList.add('selected');
    }

    // Function to change the theme selection (but not apply yet)
    function changeTheme(theme) {
        selectedTheme = theme; // Update the selected theme
        // Temporarily highlight the selected theme box
        themeBoxes.forEach(box => box.classList.remove('selected'));
        const activeBox = document.querySelector(`.color-box.${theme}`);
        if (activeBox) activeBox.classList.add('selected');
    }

    // Add click event listeners to the theme boxes
    themeBoxes.forEach(box => {
        box.addEventListener('click', function () {
            const themeClass = this.classList[1]; // e.g., 'theme-1'
            changeTheme(themeClass);
        });
    });

    // Apply Changes button logic
    applyButton.addEventListener('click', function () {
        localStorage.setItem('selectedTheme', selectedTheme); // Save the selected theme to localStorage
        applyTheme(selectedTheme); // Apply the selected theme
        showUpdatedSuccessfully();
    });

    // Reset button logic
    resetButton.addEventListener('click', function () {
        selectedTheme = defaultTheme; // Reset to the default theme
        applyTheme(defaultTheme); // Apply the default theme
        localStorage.setItem('selectedTheme', defaultTheme); // Save the default theme
        showResetSuccessfully();
    });

    // Enable/Disable Alerts Checkboxes
    const enableAlertsSwitch = document.querySelector('#alertsConfig .switch input');
    const alertCheckboxes = document.querySelectorAll('#alertsConfig .checkbox-option input[type="checkbox"]');

    // Function to toggle the disabled state of checkboxes
    function toggleAlertCheckboxes() {
        const isEnabled = enableAlertsSwitch.checked; // Get the state of the switch (on or off)
        
        // Enable or disable checkboxes depending on the switch state
        alertCheckboxes.forEach(checkbox => {
            checkbox.disabled = !isEnabled; // Disable if the switch is off
            if (!isEnabled) {
                checkbox.checked = false; // Uncheck all checkboxes if the switch is off
            }
        });
    }

    // Add event listener to the enable alerts switch
    enableAlertsSwitch.addEventListener('change', toggleAlertCheckboxes);

    // Initialize the state of checkboxes based on the switch state
    toggleAlertCheckboxes();
});

// Show success notification after settings update
function showUpdatedSuccessfully() {
    const notification = document.createElement('div');
    notification.classList.add('updated-successfully-notification');
    notification.innerHTML = `<p>Settings updated successfully!</p>`;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000); // Remove notification after 3 seconds
}

// Show reset notification after resetting settings
function showResetSuccessfully() {
    const notification = document.createElement('div');
    notification.classList.add('reset-successfully-notification');
    notification.innerHTML = `<p>Settings have been reset to default!</p>`;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000); // Remove notification after 3 seconds
}

// Toggle active button state
function toggleActive(button) {
    document.querySelectorAll('.settings-list button').forEach(btn => {
        btn.classList.remove('active');
        const img = btn.querySelector('img');
        if (img) img.src = img.src.replace('-w.png', '-g.png'); // Reset to gray icon
    });
    button.classList.add('active');
    const img = button.querySelector('img');
    if (img) img.src = img.src.replace('-g.png', '-w.png'); // Change to white icon
}

// Toggle config sections visibility
function toggleConfig(configId) {
    document.querySelectorAll('.config').forEach(config => config.style.display = 'none');
    const selectedConfig = document.getElementById(configId);
    if (selectedConfig) selectedConfig.style.display = 'block';
}
