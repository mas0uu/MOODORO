<?php
session_start();
$localhost = 'localhost';
$dbname = 'moodoro';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$localhost;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}

$user_id = $_SESSION['user_id'] ?? null;
$task_description = trim($_POST['task_description'] ?? '');

if (empty($user_id)) {
    echo "User not logged in.";
    exit;
}

if (empty($task_description)) {
    echo "Task description cannot be empty.";
    exit;
}

try {
    $logSql = "UPDATE task SET is_done = true WHERE user_id = ? AND task_description = ? AND cleared_at IS NULL LIMIT 1;";
    $logStmt = $pdo->prepare($logSql);
    $logStmt->execute([$user_id, $task_description]);

    if ($logStmt->rowCount() > 0) {
        echo "Task complete successfully!";
    } else {
        echo "No matching task found to update.";
    }
} catch (PDOException $e) {
    error_log("Task completion failed: " . $e->getMessage());
    echo "An error occurred while updating the task.";
}
?>
