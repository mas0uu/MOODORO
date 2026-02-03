<?php
session_start();

$localhost = 'localhost';
$dbname = 'moodoro';
$username = 'root';
$password = '';

$error = ""; // Initialize the error variable

try {
    $pdo = new PDO("mysql:host=$localhost;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email']);
    $passwordInput = $_POST['password'];

    $sql = "SELECT * FROM user_credentials WHERE email = ? AND deleted_at IS NULL";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user && password_verify($passwordInput, $user['password'])) {
        $_SESSION['user_id'] = $user['user_id'];

        $logSql = "INSERT INTO audit_log (user_id, activity_details, timestamp)
                   VALUES (?, 'User logged in successfully', NOW())";
        $logStmt = $pdo->prepare($logSql);
        $logStmt->execute([$user['user_id']]);

        // Return success response
        echo json_encode(['success' => true]);
        exit;
    } else {
        $error = "Invalid email or password.";
        // Return error response
        echo json_encode(['success' => false, 'error' => $error]);
        exit;
    }
}
?>


<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Moodoro: A platform to manage your moods and tasks!">
    <meta name="keywords" content="mood, settings, report, user">
    <title>Moodoro- Log in</title>
    <link rel="stylesheet" href="assets/styles/login-styles.css">
    <style>
        .error-message {
            color: red;
            font-family: poppins-light;
            font-size: 14px;
            margin-top: 5px;
        }
    </style>
</head>

<body>
    <div class="header"> 
        <div class="moodoro">moodoro</div> 
    </div>

    <div class="login-container">
        <div class="login-box">
            <div class="login-header">
                <img src="assets/images/logreg-icon.png" alt="User Icon" class="user-icon">
                <h2>Login</h2>
                <hr>
            </div>

            <form class="login-form" id="loginForm">
                <div class="input-group">
                    <label class="email">Email Address</label>
                    <input type="email" name="email" id="email" required>
                </div>
                <div class="input-group">
                    <label class="email">Password</label>
                    <div class="input-icon-wrapper">
                        <input type="password" name="password" id="loginPassword" required>
                        <img src="assets/images/eye-icon-hidden-w.png" class="eye-icon" onclick="togglePasswordVisibility('loginPassword', this)">
                    </div> 
                </div>

                <button type="submit" class="login-btn">Login</button>
                <p class="switch">Don't have an account? <a href="registration.php">Create one</a></p>
            </form>

            <div id="error-message" class="error-message" style="display: none;"></div>

        </div>
    </div>

<script>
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

    // Handle the form submission without reloading the page (AJAX-like)
    document.getElementById('loginForm').addEventListener('submit', function(event) {
        event.preventDefault(); // Prevent default form submission

        const formData = new FormData(this); // Gather form data

        fetch('login.php', {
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
</script>
</body>
</html>

