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
        $pomodoro_count = $_POST['pomodoro_count'] ?? null;
        $task_id = $_POST['task_id'] ?? null;
        $time_taken = $_POST['time_taken'] ?? null;
    
        if (empty($task_id)) {
            echo "Task description cannot be empty.";
            exit;
        }  
    
        try {
            // Query to get the original time_taken for the task
            $sql = "SELECT time_taken FROM task WHERE user_id = ? AND task_id = ? AND cleared_at IS NULL LIMIT 1";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$user_id, $task_id]);
            $task = $stmt->fetch(PDO::FETCH_ASSOC);
    
            if ($task) {
                // Add the new time_taken from the POST request to the original time_taken
                $original_time_taken = $task['time_taken'] ?? 0; // Default to 0 if there's no original time
                $new_time_taken = $original_time_taken + $time_taken;
    
                // Prepare the update query to save the new time_taken value
                $logSql = "UPDATE task SET pomodoro_count = ?, time_taken = ? WHERE user_id = ? AND task_id = ? AND cleared_at IS NULL LIMIT 1";
                $logStmt = $pdo->prepare($logSql);
                $logStmt->execute([$pomodoro_count, $new_time_taken, $user_id, $task_id]);
    
                echo "Task Updated";
            } else {
                echo "Task not found.";
            }
        } catch (PDOException $e) {
            echo "Task Update failed: " . $e->getMessage();
        }
    } else {
        echo "Task details are missing!";
    }    
?>

