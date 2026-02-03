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
    $task_description = $_POST['task_description'] ?? null;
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
    if ($user_id && $mood_id && $task_description && $pomodoro_count !== null) {
        if($mood_type == "start"){
            // Update the mood in the task table (or your actual table name)
            $stmt = $pdo->prepare("UPDATE task SET start_mood_id = ?, start_mood_time = ?, pomodoro_count = ? WHERE user_id = ? AND task_description = ? AND is_done = 0 AND cleared_at IS NULL LIMIT 1;");
            $stmt->execute([$mood_id, $timestamp, $pomodoro_count, $user_id, $task_description]);

            echo json_encode(['success' => true, 'message' => 'Mood saved successfully!']);
        } else if ($mood_type == "end"){
            // Update the mood in the task table (or your actual table name)
            $stmt = $pdo->prepare("UPDATE task SET end_mood_id = ?, end_mood_time = ?, pomodoro_count = ?, is_done = true WHERE user_id = ? AND task_description = ? AND is_done = 0 AND cleared_at IS NULL LIMIT 1;");
            $stmt->execute([$mood_id, $timestamp, $pomodoro_count, $user_id, $task_description]);
            echo json_encode(['success' => true, 'message' => 'Mood saved successfully!']);
        }

    } else {
        echo json_encode(['success' => false, 'message' => 'Missing or invalid input data!']);
    }
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
?>
