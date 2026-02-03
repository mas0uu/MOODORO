<?php
header('Content-Type: application/json');

// Start the session to access session data
session_start();

// Replace these with your actual database credentials
$host = 'localhost';
$db = 'moodoro';
$user = 'root';
$pass = '';

try {
    // Create PDO instance and set error mode
    $pdo = new PDO("mysql:host=$host;dbname=$db", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Retrieve data from session and POST request
    $user_id = $_SESSION['user_id'] ?? null;
    $mood = $_POST['mood'] ?? null;
    $task_id = $_POST['task_id'] ?? null;
    $pomodoro_count = $_POST['pomodoro_count'] ?? null;
    $timestamp = date('Y-m-d H:i:s');
    $mood_type = $_POST['mood_type'] ?? null;

    // PHP equivalent of moodMap
    $moodMap = [
        'Surprised' => 1,
        'Happy' => 2,
        'Sad' => 3,
        'Neutral' => 4,
        'Disgusted' => 5,
        'Angry' => 6,
        'Fearful' => 7
    ];

    // Get the mood ID from the map, default to null if mood is not in the map
    $mood_id = $moodMap[$mood] ?? null;

    // Ensure all required data is present
    if ($user_id && $mood_id && $task_id && $pomodoro_count !== null) {
        if($mood_type == "start" || $mood_type == "retake"){
            // Query the original time_taken for the task
            $sql = "SELECT time_taken FROM task WHERE user_id = ? AND task_id = ? AND is_done = 0 AND cleared_at IS NULL LIMIT 1";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$user_id, $task_id]);
            $task = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($task) {
                // Add the new time_taken from the POST request to the original time_taken
                $original_time_taken = $task['time_taken'] ?? 0; // Default to 0 if no time exists
                $new_time_taken = $original_time_taken + $_POST['time_taken'];

                // Update the task with the new mood and time_taken
                $stmt = $pdo->prepare("UPDATE task SET start_mood_id = ?, start_mood_time = ?, pomodoro_count = ?, time_taken = ? WHERE user_id = ? AND task_id = ? AND is_done = 0 AND cleared_at IS NULL LIMIT 1");
                $stmt->execute([$mood_id, $timestamp, $pomodoro_count, $new_time_taken, $user_id, $task_id]);

                echo json_encode(['success' => true, 'message' => 'Mood and time updated successfully!']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Task not found!']);
            }
        } else if ($mood_type == "end"){
            // Query the original time_taken for the task
            $sql = "SELECT time_taken FROM task WHERE user_id = ? AND task_id = ? AND is_done = 0 AND cleared_at IS NULL LIMIT 1";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$user_id, $task_id]);
            $task = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($task) {
                // Add the new time_taken from the POST request to the original time_taken
                $original_time_taken = $task['time_taken'] ?? 0; // Default to 0 if no time exists
                $new_time_taken = $original_time_taken + $_POST['time_taken'];

                // Update the task with the new mood, time_taken, and mark as done
                $stmt = $pdo->prepare("UPDATE task SET end_mood_id = ?, end_mood_time = ?, pomodoro_count = ?, is_done = true, time_taken = ? WHERE user_id = ? AND task_id = ? AND is_done = 0 AND cleared_at IS NULL LIMIT 1");
                $stmt->execute([$mood_id, $timestamp, $pomodoro_count, $new_time_taken, $user_id, $task_id]);

                echo json_encode(['success' => true, 'message' => 'Mood and time updated successfully!']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Task not found!']);
            }
        }

    } else {
        echo json_encode(['success' => false, 'message' => 'Missing or invalid input data!']);
    }
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
?>
