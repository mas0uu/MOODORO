const password = document.getElementById('password');
const confirmPassword = document.getElementById('confirm_Password');
const warning = document.getElementById('password-warning');

warning.style.display = 'none'; // Initially hide the warning message

// Function to validate the entire form
function validateForm() {
    let valid = true;

    // Check if all required fields are filled
    const requiredFields = document.querySelectorAll("#registrationForm input[required]");
    requiredFields.forEach(function(field) {
        if (!field.value) {
            field.style.border = '1.5px solid red'; // Highlight missing fields in red
            valid = false;
        } else {
            field.style.border = '1.5px solid white'; // Reset border if filled
        }
    });

    // Check if password and confirm password match
    if (password.value !== confirmPassword.value) {
        warning.style.display = 'block'; // Show the warning message
        confirmPassword.style.border = '1.5px solid red';
        valid = false;
    } else {
        warning.style.display = 'none'; // Hide the warning if passwords match
        confirmPassword.style.border = '1.5px solid white';
    }

    // Return false to prevent form submission if validation fails
    return valid;
}

// Check password match while typing
confirmPassword.addEventListener('input', function() {
    if (password.value !== confirmPassword.value) {
        warning.style.display = 'block';
        confirmPassword.style.border = '1.5px solid red';
    } else {
        warning.style.display = 'none';
        confirmPassword.style.border = '1.5px solid white';
    }

});

function togglePasswordVisibility(inputId, iconElement) {
    const passwordInput = document.getElementById(inputId);

    if (passwordInput.type === "password") {
        passwordInput.type = "text"; // Show the password
        iconElement.src = "assets/images/eye-icon-w.png"; // Change to visible eye icon
    } else {
        passwordInput.type = "password"; // Hide the password
        iconElement.src = "assets/images/eye-icon-hidden-w.png"; // Change to hidden eye icon
    }
}