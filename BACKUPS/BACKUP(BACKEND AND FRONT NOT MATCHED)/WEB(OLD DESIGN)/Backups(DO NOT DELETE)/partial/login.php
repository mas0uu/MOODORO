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

if (isset($_POST['login'])) {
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

        header("location: main.php");
        exit;
    } else {
        $error = "Invalid email or password.";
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
    <link rel="stylesheet" href="login-styles.css">
</head>

<body>
    <div class="header"> 
        <div class="moodoro">moodoro</div> 
    </div>

    <div class="login-container">
        <div class="login-box">
            <div class="login-header">
                <img src="images/logreg-icon.png" alt="User Icon" class="user-icon">
                <h2>Login</h2>
                <hr>
            </div>

            <?php if ($error): ?>
                <script>
                    alert("<?php echo $error; ?>");
                </script>
            <?php endif; ?>

            <form class="login-form" method="POST" action="login.php">
                <div class="input-group">
                    <label class="email">Email Address</label>
                    <input type="email" name="email" required>
                </div>
                <div class="input-group">
                    <label class="email">Password</label>
                    <div class="input-icon-wrapper">
                        <input type="password" name="password" id="loginPassword" required>
                        <img src="images/eye-icon-hidden-w.png" class="eye-icon" onclick="togglePasswordVisibility('loginPassword', this)">
                    </div> 
                </div>

                <button type="submit" name="login" class="login-btn">Login</button>
                <p class="switch">Don't have an account? <a href="registration.php">Create one</a></p>
            </form>

        </div>
    </div>

<script>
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