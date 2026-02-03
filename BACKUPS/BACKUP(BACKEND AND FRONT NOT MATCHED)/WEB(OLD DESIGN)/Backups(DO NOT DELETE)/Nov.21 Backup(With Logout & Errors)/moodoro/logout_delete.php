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
    echo "Connection failed: " . $e->getMessage();
    exit();
}

if (isset($_POST['action'])) {
    $action = $_POST['action']; // Get the action (logout or delete)

    // Perform action based on the request
    if ($action === 'logout') {
        
        session_unset();
        session_destroy();
        header("Location: login.php");
        exit();
    } 
    elseif ($action === 'delete') {
        // Check if the user is logged in
        if (isset($_SESSION['user_id'])) {
            $user_id = $_SESSION['user_id'];

            // Check if user exists and is not already marked as deleted
            $checkSql = "SELECT * FROM user_credentials WHERE user_id = ? AND deleted_at IS NULL";
            $checkStmt = $pdo->prepare($checkSql);
            $checkStmt->execute([$user_id]);
            $userExists = $checkStmt->fetch();

            if ($userExists) {
                try {
                    // Soft delete the user by setting deleted_at to the current timestamp
                    $sql = "UPDATE user_credentials SET deleted_at = NOW() WHERE user_id = ?";
                    $stmt = $pdo->prepare($sql);

                    if ($stmt->execute([$user_id])) {
                        // Log the soft delete in the audit_log
                        $logSql = "INSERT INTO audit_log (user_id, activity_type, activity_details, timestamp)
                                   VALUES (?, 'Account Deleted', 'User account marked as deleted', NOW())";
                        $logStmt = $pdo->prepare($logSql);
                        $logStmt->execute([$user_id]);

                        // Clear the session variables and destroy the session
                        unset($_SESSION['user_id']);
                        session_destroy();

                        echo "Account deleted successfully. Redirecting to login page...";
                        header("Refresh: 2; url=login.php"); // Redirect after a short delay
                        exit();
                    } else {
                        $error = "Error marking account as deleted. Please try again.";
                        echo $error;
                    }
                } catch (Exception $e) {
                    $error = "Failed to delete account: " . $e->getMessage();
                    echo $error;
                }
            } else {
                // User does not exist or is already deleted
                echo "User does not exist or is already deleted.";
            }
        } else {
            echo "User not logged in.";
        }
    }
}
?>
