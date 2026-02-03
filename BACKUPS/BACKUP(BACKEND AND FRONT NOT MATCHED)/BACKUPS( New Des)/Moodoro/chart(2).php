<?php
// Start session
session_start();

// Replace these with your actual database credentials
$host = 'localhost';
$db = 'moodoro';
$user = 'root';
$pass = '';

header('Content-Type: application/json');

try {
    // Create PDO instance and set error mode
    $pdo = new PDO("mysql:host=$host;dbname=$db", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Map mood IDs to descriptions
    $moodMap = [
        1 => 'Surprised',
        2 => 'Happy',
        3 => 'Sad',
        4 => 'Neutral',
        5 => 'Disgust',
        6 => 'Angry',
        7 => 'Fearful'
    ];

    // Define time periods
    $queries = [
        'daily' => "SELECT start_mood_id, end_mood_id, start_mood_time, end_mood_time 
                    FROM task 
                    WHERE user_id = ? 
                      AND DATE(start_mood_time) = ? 
                      AND cleared_at IS NULL;",
        'weekly' => "SELECT start_mood_id, end_mood_id, start_mood_time, end_mood_time 
                     FROM task 
                     WHERE user_id = ? 
                       AND start_mood_time >= ? 
                       AND start_mood_time <= ? 
                       AND cleared_at IS NULL;",
        'monthly' => "SELECT start_mood_id, end_mood_id, start_mood_time, end_mood_time 
                      FROM task 
                      WHERE user_id = ? 
                        AND DATE(start_mood_time) >= ? 
                        AND cleared_at IS NULL;"
    ];
    
    $currentDate = date('Y-m-d');
    $startOfWeek = date('Y-m-d', strtotime('monday this week'));
    $endOfWeek = date('Y-m-d');  // Today, ensure the current date is used
    
    // Execute queries
    $stmtDaily = $pdo->prepare($queries['daily']);
    $stmtDaily->execute([$_SESSION['user_id'], $currentDate]);
    $data['daily'] = $stmtDaily->fetchAll(PDO::FETCH_ASSOC);

    $stmtWeekly = $pdo->prepare($queries['weekly']);
    $stmtWeekly->execute([$_SESSION['user_id'], $startOfWeek . ' 00:00:00', $endOfWeek . ' 23:59:59']);
    $data['weekly'] = $stmtWeekly->fetchAll(PDO::FETCH_ASSOC);

    $startOfMonth = date('Y-m-01');
    $stmtMonthly = $pdo->prepare($queries['monthly']);
    $stmtMonthly->execute([$_SESSION['user_id'], $startOfMonth]);
    $data['monthly'] = $stmtMonthly->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($data);

} catch (PDOException $e) {
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
