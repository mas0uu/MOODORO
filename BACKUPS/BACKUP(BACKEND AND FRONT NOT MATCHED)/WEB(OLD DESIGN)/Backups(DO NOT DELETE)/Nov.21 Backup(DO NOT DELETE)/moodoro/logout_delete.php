<?php
session_start();
$localhost = 'localhost';
$dbname = 'moodoro';  
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$localhost;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo "Connection failed: " . $e->getMessage();
    exit(); // Exit if connection fails
}

// Display error messages if any
$error = '';

// Handle Logout
if (isset($_POST['logout']) && isset($_SESSION['user_id'])) {
    try {
        // Call the stored procedure to log the logout
        $logSql = "CALL log_user_logout(?)";
        $logStmt = $pdo->prepare($logSql);
        $logStmt->execute([$_SESSION['user_id']]);

        // Destroy session securely
        session_unset();
        session_destroy();
        
        // Redirect to login page after logout
        header("Location: login.php");
        exit();
    } catch (Exception $e) {
        $error = "Failed to log out: " . $e->getMessage();
    }
}

// Handle Account Deletion
if (isset($_POST['delete_account']) && isset($_SESSION['user_id'])) {
    $user_id = $_SESSION['user_id']; 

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

                // Clear the session and redirect to a confirmation page
                session_destroy();
                echo "Account deleted successfully. Redirecting to login page...";
                header("Refresh: 2; url=login.php"); // Redirect after a short delay
                exit();
            } else {
                $error = "Error marking account as deleted. Please try again.";
            }
        } catch (Exception $e) {
            $error = "Failed to delete account: " . $e->getMessage();
        }
    } else {
        $error = "User does not exist or is already deleted."; 
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Account Settings</title>
    <style>
        .btn-container {
            display: flex;
            gap: 15px;
        }
        .delete-btn, .logout-btn, .logs-btn {
            padding: 10px 20px;
            color: white;
            border: none;
            cursor: pointer;
            font-size: 16px;
            border-radius: 5px;
            text-decoration: none;
            text-align: center;
        }
        .delete-btn {
            background-color: red;
        }
        .logout-btn {
            background-color: blue;
        }
        .logs-btn {
            background-color: green;
        }
        .error {
            color: red;
            margin-top: 10px;
        }
    </style>
</head>
<body>

    <div class="account-settings-container">
        <h1>Account Settings</h1>
        <?php 
        if (isset($_SESSION['user_id'])) {
            echo "Welcome, User " . htmlspecialchars($_SESSION['user_id']);
        } else {
            echo "User ID not found. Please log in.";
        } 
        ?>
        <div class="btn-container">
            <!-- Delete Account Form -->
            <form id="deleteAccountForm" action="" method="post" onsubmit="return confirmDelete();">
                <input type="submit" name="delete_account" value="Delete Account" class="delete-btn">
            </form>

            <!-- Logout Form -->
            <form action="" method="post">
                <input type="submit" name="logout" value="Logout" class="logout-btn">
            </form>

            <!-- View Logs Button -->
            <a href="view_logs.php" class="logs-btn">View Audit Logs</a>
        </div>

        <!-- Display error messages -->
        <?php if ($error) { echo "<p class='error'>$error</p>"; } ?>
    </div>

    <script>
        function confirmDelete() {
            return confirm("Are you sure you want to delete your account? This action cannot be undone.");
        }
    </script>

</body>
</html>
