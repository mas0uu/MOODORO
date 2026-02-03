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

if (isset($_POST['task_ids'])) {
    $task_ids = json_decode($_POST['task_ids'], true); // Decode JSON string
    if (empty($task_ids)) {
        echo "No task IDs provided.";
        exit;
    }

    $user_id = $_SESSION['user_id'] ?? null;
    $timestamp = date('Y-m-d H:i:s');

    try {
        $placeholders = implode(',', array_fill(0, count($task_ids), '?'));
        $logSql = "UPDATE task SET cleared_at = ? WHERE user_id = ? AND task_id IN ($placeholders) AND cleared_at IS NULL;";
        $logStmt = $pdo->prepare($logSql);
        $logStmt->execute(array_merge([$timestamp, $user_id], $task_ids));

        echo "Tasks Deleted Successfully";
    } catch (PDOException $e) {
        echo "Task Delete failed: " . $e->getMessage();
    }
} else {
    echo "Task details are missing!";
}
?>
