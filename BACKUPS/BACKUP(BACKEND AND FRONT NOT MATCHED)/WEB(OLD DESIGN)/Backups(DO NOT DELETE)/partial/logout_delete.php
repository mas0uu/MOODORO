<?php
session_start();

// Database connection
$localhost = 'localhost';
$dbname = 'moodoro';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$localhost;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Connection failed. Please try again later.");
}

// Check if an action is specified
if (isset($_POST['action'])) {
    $action = $_POST['action'];

    if ($action === 'logout') {
        // Logout action
        if (isset($_SESSION['user_id'])) {
            $user_id = $_SESSION['user_id'];

            // Log the logout activity
            $logSql = "INSERT INTO audit_log (user_id, activity_details, timestamp)
                       VALUES (?, 'User logged out successfully', NOW())";
            $logStmt = $pdo->prepare($logSql);
            $logStmt->execute([$user_id]);
        }

        // Destroy the session
        session_unset();
        session_destroy();
        header("Location: login.php");
        exit();
    } elseif ($action === 'delete') {
        if (isset($_SESSION['user_id'])) {
            $user_id = $_SESSION['user_id'];

            // Check if user exists and is not already deleted
            $checkSql = "SELECT * FROM user_credentials WHERE user_id = ? AND deleted_at IS NULL";
            $checkStmt = $pdo->prepare($checkSql);
            $checkStmt->execute([$user_id]);

            if ($user = $checkStmt->fetch()) {
                try {
                    // Soft delete user
                    $sql = "UPDATE user_credentials SET deleted_at = NOW() WHERE user_id = ?";
                    $stmt = $pdo->prepare($sql);

                    if ($stmt->execute([$user_id])) {
                        // Log the deletion
                        $logSql = "INSERT INTO audit_log (user_id, activity_details, timestamp)
                                   VALUES (?, 'User account marked as deleted', NOW())";
                        $logStmt = $pdo->prepare($logSql);
                        $logStmt->execute([$user_id]);

                        // Destroy the session
                        session_unset();
                        session_destroy();

                        echo "Account deleted successfully. Redirecting to login page...";
                        header("Refresh: 2; url=login.php");
                        exit();
                    } else {
                        echo "Error marking account as deleted. Please try again.";
                    }
                } catch (Exception $e) {
                    echo "Failed to delete account: " . $e->getMessage();
                }
            } else {
                echo "User does not exist or is already deleted.";
            }
        } else {
            echo "User not logged in.";
        }
    }
}
?>
