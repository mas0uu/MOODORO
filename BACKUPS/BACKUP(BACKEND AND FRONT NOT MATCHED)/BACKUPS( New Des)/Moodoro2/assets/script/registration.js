const password = document.getElementById('password');
const confirmPassword = document.getElementById('confirmPassword');
const warning = document.getElementById('password-warning');
warning.style.display = 'none';

function validateForm() {
    let valid = true;

    if (password.value !== confirmPassword.value) {
        warning.style.display = 'block';
        password.style.border = '1.5px solid red';
        confirmPassword.style.border = '1.5px solid red';
        valid = false;
    } else {
        warning.style.display = 'none';
        confirmPassword.style.border = '';
        password.style.border = '';
    }

    return valid;
}

// JavaScript to handle form errors

// Check if there's an error passed from the backend (e.g. ?error=true)
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.has('error')) {
    // Example: if there was an error with the email input, we display the error message
    const emailError = document.getElementById('emailError');
    const emailInput = document.getElementById('email');
    emailError.style.display = 'block';
    emailError.textContent = 'This email is already registered. Please use a different email.';
    emailInput.style.border = '1.5px solid red';
}



function togglePasswordVisibility(inputId, iconElement) {
    const passwordInput = document.getElementById(inputId);

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        iconElement.src = "assets/images/eye-icon-w.png";
    } else {
        passwordInput.type = "password";
        iconElement.src = "assets/images/eye-icon-hidden-w.png";
    }
}