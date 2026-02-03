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
    
    if (isset($_POST['action']) && $_POST['action'] === 'addTaskForm') {
        if (isset($_POST['task_description'], $_POST['pomodoro_count'])) {
            $user_id = $_SESSION['user_id'] ?? null;
            $task_description = $_POST['task_description'];
            $pomodoro_count = (int)$_POST['pomodoro_count'];
    
            // Validate input
            if (empty($task_description)) {
                echo "Task description cannot be empty.";
                exit;
            }
            if ($pomodoro_count <= 0) {
                echo "Pomodoro count must be greater than 0.";
                exit;
            }
    
            try {
                // Prepare the insert query
                $logSql = "INSERT INTO task (user_id, task_description, pomodoro_count, start_mood_id, start_mood_time, end_mood_id, end_mood_time) 
                           VALUES (?, ?, ?, NULL, NULL, NULL, NULL)";
                $logStmt = $pdo->prepare($logSql);
                $logStmt->execute([$user_id, $task_description, $pomodoro_count]);
    
                echo "Task added successfully!";
            } catch (PDOException $e) {
                echo "Error inserting task: " . $e->getMessage();
            }
        } else {
            echo "Task details are missing!";
        }
    }


