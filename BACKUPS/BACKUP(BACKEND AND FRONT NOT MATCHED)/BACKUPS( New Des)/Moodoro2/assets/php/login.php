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
