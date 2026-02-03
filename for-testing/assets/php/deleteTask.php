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
    
    

    if (isset($_POST['task_id'])) {
        $user_id = $_SESSION['user_id'] ?? null;
        $timestamp = date('Y-m-d H:i:s');
        $task_id = $_POST['task_id'] ?? null;
        if (empty($task_id)) {
            echo "Task description cannot be empty.";
            exit;
        }

        try {
            // Prepare the insert query
            $logSql = "UPDATE task SET cleared_at = ? WHERE user_id = ? AND task_id = ? AND cleared_at is NULL LIMIT 1;";
            $logStmt = $pdo->prepare($logSql);
            $logStmt->execute([$timestamp, $user_id, $task_id]);

            echo "Task Deleted Sucessfully";
        } catch (PDOException $e) {
            echo "Task Delete failed: " . $e->getMessage();
        }
    } else {
        echo "Task details are missing!";
    }
    
?>

