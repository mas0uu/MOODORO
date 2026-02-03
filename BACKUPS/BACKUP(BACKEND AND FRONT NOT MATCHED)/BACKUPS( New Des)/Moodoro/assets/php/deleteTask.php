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
    
    $task_description = $_POST['task_description'] ?? null;

    if (isset($_POST['task_description'])) {
        $user_id = $_SESSION['user_id'] ?? null;
        $task_description = $_POST['task_description'];
        $timestamp = date('Y-m-d H:i:s');
        // Validate input
        if (empty($task_description)) {
            echo "Task description cannot be empty.";
            exit;
        }


        try {
            // Prepare the insert query
            $logSql = "UPDATE task SET cleared_at = ? WHERE user_id = ? AND task_description = ? AND cleared_at is NULL LIMIT 1;";
            $logStmt = $pdo->prepare($logSql);
            $logStmt->execute([$timestamp, $user_id, $task_description]);

            echo "Task cleared successfully!";
        } catch (PDOException $e) {
            echo "Task cleared failed: " . $e->getMessage();
        }
    } else {
        echo "Task details are missing!";
    }
    
?>

