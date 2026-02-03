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
        header("Location: ../../login.html");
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
                        header("location: ../../login.html");
                        exit();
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
    } elseif ($action === 'changePass') {
        if (isset($_SESSION['user_id'])) {
            $user_id = $_SESSION['user_id'];
            $old_password = $_POST['oldPassword'];
            $new_password = $_POST['newPassword'];
            $confirm_password = $_POST['confirmPassword'];

            // Fetch the user's current password from the database
            $stmt = $pdo->prepare("SELECT password FROM user_credentials WHERE user_id = ?");
            $stmt->execute([$user_id]);
            $userpass = $stmt->fetch();

            // Verify the old password
            if ($userpass) {
                if (!password_verify($old_password, $userpass['password'])) {
                    echo json_encode(['success' => false, 'error' => 'Old password is incorrect.']);
                    exit();
                }
            }

            // Check if the new password and confirm password match
            if ($new_password !== $confirm_password) {
                echo json_encode(['success' => false, 'error' => 'Passwords do not match.']);
                exit();
            }

            // Hash the new password and update the database
            $new_pass = password_hash($new_password, PASSWORD_BCRYPT);
            $updateStmt = $pdo->prepare("UPDATE user_credentials SET password = ? WHERE user_id = ?");
            
            if ($updateStmt->execute([$new_pass, $user_id])) {
                // Log the password change activity
                $log_sql = "INSERT INTO audit_log (user_id, activity_details, timestamp) 
                            VALUES (?, 'Password changed successfully', NOW())";
                $log_stmt = $pdo->prepare($log_sql);
                $log_stmt->execute([$user_id]);

                // Respond with success
                echo json_encode(['success' => true, 'message' => 'Password changed successfully. Redirecting...']);
                session_destroy();
                exit();
            } else {
                echo json_encode(['success' => false, 'error' => 'Failed to update password.']);
                exit();
            }
        }
        exit();
    }
}
?>