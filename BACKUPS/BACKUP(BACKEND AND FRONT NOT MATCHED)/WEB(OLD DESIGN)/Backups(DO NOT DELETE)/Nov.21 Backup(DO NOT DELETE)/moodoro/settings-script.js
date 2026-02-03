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
