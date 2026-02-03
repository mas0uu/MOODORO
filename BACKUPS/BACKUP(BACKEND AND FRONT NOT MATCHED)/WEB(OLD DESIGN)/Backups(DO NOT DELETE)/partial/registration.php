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

if (isset($_POST['register'])) {
    $email = $_POST['email'];
    $password = password_hash($_POST['password'], PASSWORD_BCRYPT);
    $lastname = $_POST['last_name'];
    $firstname = $_POST['first_name'];
    $middlename = $_POST['middle_name'];

    // Check if email exists (even if soft-deleted)
    $sqlCheckEmail = "SELECT user_id, deleted_at FROM user_credentials WHERE email = ?";
    $stmtCheckEmail = $pdo->prepare($sqlCheckEmail);
    $stmtCheckEmail->execute([$email]);
    $userRecord = $stmtCheckEmail->fetch(PDO::FETCH_ASSOC);

    if ($userRecord) {
        if ($userRecord['deleted_at'] !== null) {
            // Reactivate account
            try {
                $pdo->beginTransaction();

                // Update user_credentials
                $sqlReactivateCredentials = "UPDATE user_credentials SET password = ?, deleted_at = NULL WHERE user_id = ?";
                $stmtReactivateCredentials = $pdo->prepare($sqlReactivateCredentials);
                if (!$stmtReactivateCredentials->execute([$password, $userRecord['user_id']])) {
                    throw new Exception("Failed to reactivate user credentials.");
                }

                // Update user_information
                $sqlUpdateInfo = "UPDATE user_information SET first_name = ?, middle_name = ?, last_name = ? WHERE user_id = ?";
                $stmtUpdateInfo = $pdo->prepare($sqlUpdateInfo);
                if (!$stmtUpdateInfo->execute([$firstname, $middlename, $lastname, $userRecord['user_id']])) {
                    throw new Exception("Failed to update user information.");
                }

                $pdo->commit();
                echo "<script>alert('Account reactivated successfully! Redirecting to login...'); window.location.href = 'login.php';</script>";
            } catch (Exception $e) {
                $pdo->rollBack();
                echo "<div class='alert alert-danger'>" . $e->getMessage() . "</div>";
            }
        } else {
            echo "<script>alert('This email is already registered. Please use a different email.');</script>";
        }
    } else {
        // Proceed with new registration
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
            echo "<script>alert('Registration successful! Redirecting to login...'); window.location.href = 'login.php';</script>";
        } catch (Exception $e) {
            $pdo->rollBack();
            echo "<div class='alert alert-danger'>" . $e->getMessage() . "</div>";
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
    <title>Moodoro- Register</title>
    <link rel="stylesheet" href="registration-styles.css">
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
                <img src="images/logreg-icon.png" alt="User Icon" class="user-icon">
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
                        <label for="middleName">Middle Name</label>
                        <input type="text" id="middleName" name="middle_name">
                    </div>
                </div>

                <div class="forms">
                    <label for="email">Email Address</label>
                    <input type="email" id="email" name="email" required>
                </div>

                <div class="forms">
                    <label for="password">Password</label>
                    <div class="input-icon-wrapper">
                        <input type="password" id="password" name="password" required>
                        <img src="images/eye-icon-hidden-w.png" class="eye-icon" onclick="togglePasswordVisibility('password', this)">
                    </div>
                </div>

                <div class="forms">
                    <label for="confirmPassword">Confirm Password</label>
                    <span id="password-warning" class="password-warning">Passwords do not match.</span>
                    <div class="input-icon-wrapper">
                        <input type="password" id="confirmPassword" name="confirm_password" required>
                        <img src="images/eye-icon-hidden-w.png" class="eye-icon" onclick="togglePasswordVisibility('confirmPassword', this)">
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
                alert('Passwords do not match. Please make sure both passwords are the same.');
                confirmPassword.style.border = '1.5px solid red';
                valid = false;
            } else {
                confirmPassword.style.border = '1.5px solid white';
            }

            return valid; 
        }

        function togglePasswordVisibility(inputId, iconElement) {
            const passwordInput = document.getElementById(inputId);

            if (passwordInput.type === "password") {
                passwordInput.type = "text"; 
                iconElement.src = "images/eye-icon-w.png"; 
            } else {
                passwordInput.type = "password"; 
                iconElement.src = "images/eye-icon-hidden-w.png"; 
            }
        }
    </script>
</body>
</html>
