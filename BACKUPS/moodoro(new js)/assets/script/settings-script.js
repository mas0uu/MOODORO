document.addEventListener("DOMContentLoaded", function () {
    const workIntervalSelect = document.getElementById('work-interval');
    const shortBreakSelect = document.getElementById('short-break');
    const longBreakSelect = document.getElementById('long-break');
    const themeBoxes = document.querySelectorAll('.color-box');
    const applyButton = document.querySelector('.apply-changes-btn');
    const resetButton = document.querySelector('.reset-changes-btn');
    const defaultTheme = 'theme-3';
    let selectedTheme = localStorage.getItem('selectedTheme') || defaultTheme;

    // Load initial settings from localStorage
    if (localStorage.getItem('workInterval')) workIntervalSelect.value = localStorage.getItem('workInterval');
    if (localStorage.getItem('shortBreak')) shortBreakSelect.value = localStorage.getItem('shortBreak');
    if (localStorage.getItem('longBreak')) longBreakSelect.value = localStorage.getItem('longBreak');

    applyTheme(selectedTheme);

    // Unified settings function
    function applySettings(action) {
        if (action === 'apply') {
            // Timer settings
            localStorage.setItem('workInterval', parseFloat(workIntervalSelect.value));
            localStorage.setItem('shortBreak', parseFloat(shortBreakSelect.value));
            localStorage.setItem('longBreak', parseFloat(longBreakSelect.value));

            // Theme settings
            localStorage.setItem('selectedTheme', selectedTheme);
            applyTheme(selectedTheme);

            showUpdatedSuccessfully();
        } else if (action === 'reset') {
            // Timer settings
            workIntervalSelect.value = 0.15;
            shortBreakSelect.value = 0.05;
            longBreakSelect.value = 0.1;
            localStorage.setItem('workInterval', 0.15);
            localStorage.setItem('shortBreak', 0.05);
            localStorage.setItem('longBreak', 0.1);

            // Theme settings
            selectedTheme = defaultTheme;
            applyTheme(defaultTheme);
            localStorage.setItem('selectedTheme', defaultTheme);

            showResetSuccessfully();
        }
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

    themeBoxes.forEach(box => {
        box.addEventListener('click', function () {
            selectedTheme = this.classList[1];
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
