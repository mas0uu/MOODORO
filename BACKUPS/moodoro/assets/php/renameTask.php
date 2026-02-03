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
$task_id = trim($_POST['task_id'] ?? '');

if (empty($user_id)) {
    echo "User not logged in.";
    exit;
}

if (empty($task_description)) {
    echo "Task description cannot be empty.";
    exit;
}

if (empty($task_id)) {
    echo "Task id cannot be empty.";
    exit;
}

try {
    $logSql = "UPDATE task SET task_description = ? WHERE user_id = ? AND task_id = ? AND cleared_at IS NULL LIMIT 1;";
    $logStmt = $pdo->prepare($logSql);
    $logStmt->execute([$task_description, $user_id, $task_id]);

    if ($logStmt->rowCount() > 0) {
        echo "Task Renamed Sucessfully!";
    } else {
        echo "No matching task found to rename.";
    }
} catch (PDOException $e) {
    error_log("Task Renamed Failed: " . $e->getMessage());
    echo "An error occurred while updating the task.";
}
?>
