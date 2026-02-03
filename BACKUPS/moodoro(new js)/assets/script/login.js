    document.getElementById('loginForm').addEventListener('submit', function(event) {
        event.preventDefault(); // Prevent default form submission

        const formData = new FormData(this); // Gather form data

        fetch('./assets/php/login.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json()) // Parse the JSON response
        .then(data => {
            if (data.success) {
                window.location.href = "main.php"; // Redirect to the main page if successful
            } else {
                document.getElementById('error-message').style.display = 'block';
                document.getElementById('error-message').textContent = data.error; // Display error message
                document.getElementById('email').style.border = '1.5px solid red'; // Highlight email input on error
                document.getElementById('loginPassword').style.border = '1.5px solid red';
            }
        })
        .catch(error => {
            console.error('Error:', error);
            document.getElementById('error-message').style.display = 'block';
            document.getElementById('error-message').textContent = "An error occurred. Please try again later.";
        });
    });



 
    // Password visibility toggle function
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

