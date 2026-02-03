<?php
$localhost = 'localhost';
$dbname = 'moodoro';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$localhost;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}

$error = "";

if (isset($_POST['register'])) {
    $email = $_POST['email'];
    $password = password_hash($_POST['password'], PASSWORD_BCRYPT);
    $lastname = $_POST['last_name'];
    $firstname = $_POST['first_name'];
    $middlename = $_POST['middle_name'];

    $sqlCheckEmail = "SELECT user_id, deleted_at FROM user_credentials WHERE email = ?";
    $stmtCheckEmail = $pdo->prepare($sqlCheckEmail);
    $stmtCheckEmail->execute([$email]);
    $userRecords = $stmtCheckEmail->fetchAll(PDO::FETCH_ASSOC);

    $activeAccountExists = false;

    foreach ($userRecords as $userRecord) {
        if ($userRecord['deleted_at'] === null) {
            $activeAccountExists = true;
            break;
        }
    }

    if ($activeAccountExists) {
        $error = "This email is already registered. Please use a different email.";
    } else {
        try {
            $pdo->beginTransaction();

            $sqlCredentials = "INSERT INTO user_credentials (email, password) VALUES (?, ?)";
            $stmtCredentials = $pdo->prepare($sqlCredentials);
            if (!$stmtCredentials->execute([$email, $password])) {
                throw new Exception("Failed to register user credentials.");
            }

            $userId = $pdo->lastInsertId();

            $sqlInfo = "INSERT INTO user_information (user_id, first_name, middle_name, last_name) VALUES (?, ?, ?, ?)";
            $stmtInfo = $pdo->prepare($sqlInfo);
            if (!$stmtInfo->execute([$userId, $firstname, $middlename, $lastname])) {
                throw new Exception("Failed to save user information.");
            }

            $pdo->commit();
            header("Location: login.php");
            exit;
        } catch (Exception $e) {
            $pdo->rollBack();
            $error = "An error occurred during registration.";
        }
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
    <title>Moodoro - Register</title>
    <link rel="stylesheet" href="assets/styles/registration-styles.css">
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
    
    <div class="registration-container">
        <div class="registration-form">
            <h2>Registration</h2>
            <hr>
            <h3 class="person">
                <img src="assets/images/logreg-icon.png" alt="User Icon" class="user-icon">
                Personal Information
            </h3>

            <form action="" method="POST" id="registrationForm" onsubmit="return validateForm();">
                <div class="personal-info">
                    <div class="forms">
                        <label for="last_name">Last Name</label>
                        <input type="text" id="last_name" name="last_name" required>
                    </div>

                    <div class="forms">
                        <label for="first_name">First Name</label>
                        <input type="text" id="first_name" name="first_name" required>
                    </div>

                    <div class="forms">
                        <label for="middle_name">Middle Name</label>
                        <input type="text" id="middle_name" name="middle_name">
                    </div>
                </div>

                <div class="forms">
                    <label for="email">Email Address</label>
                    <input type="email" id="email" name="email" required>
                    <?php if (!empty($error)): ?>
                    <!-- Show the error message and set the border to red -->
                    <span class="error-message"><?= $error ?></span>
                    <script>
                        const email = document.getElementById('email');
                        email.style.border = '1.5px solid red';
                    </script>
                <?php else: ?>
                    <!-- If no error, reset the border of the email input and remove the span if it exists -->
                    <script>
                        const email = document.getElementById('email');
                        const errorSpan = document.querySelector('.error-message');
                        
                        // Reset the border
                        email.style.border = '';
                        // If the error message span exists, remove it
                        if (errorSpan) {
                            errorSpan.remove();
                        }
                    </script>
                <?php endif; ?>

                </div>

                <div class="forms">
                    <label for="password">Password</label>
                    <span id="password-warning" class="error-message">Passwords do not match.</span>
                    <div class="input-icon-wrapper">
                        <input type="password" id="password" name="password" required>
                        <img src="assets/images/eye-icon-hidden-w.png" class="eye-icon" onclick="togglePasswordVisibility('password', this)">
                    </div>
                </div>

                <div class="forms">
                    <label for="confirmPassword">Confirm Password</label>
                    <div class="input-icon-wrapper">
                        <input type="password" id="confirmPassword" name="confirm_password" required>
                        <img src="assets/images/eye-icon-hidden-w.png" class="eye-icon" onclick="togglePasswordVisibility('confirmPassword', this)">
                    </div>
                </div>

                <button type="submit" name="register" class="submit-btn">Register</button>
            </form>

            <p class="switch">Have an Account? <a href="login.php">Login</a></p>
        </div>
    </div>

    <script>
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
    </script>
</body>
</html>
