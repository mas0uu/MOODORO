<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!isset($input['userId'])) {
        echo json_encode(['success' => false, 'message' => 'User ID is missing.']);
        exit;
    }

    $dsn = 'mysql:host=localhost;dbname=moodoro;charset=utf8mb4';
    $username = 'root';
    $password = '';

    try {
        $pdo = new PDO($dsn, $username, $password);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

        $stmt = $pdo->prepare("
            INSERT INTO alert_settings (user_id, pomodoro_start, pomodoro_end, task_due, break_start, break_end, reminder_notification) 
            VALUES (:user_id, :pomodoro_start, :pomodoro_end, :task_due, :break_start, :break_end, :reminder_notification)
        ");

        $stmt->execute([
            ':user_id' => $input['userId'],
            ':pomodoro_start' => $input['pomodoroStart'],
            ':pomodoro_end' => $input['pomodoroEnd'],
            ':task_due' => $input['taskDue'],
            ':break_start' => $input['breakStart'],
            ':break_end' => $input['breakEnd'],
            ':reminder_notification' => $input['reminderNotification']
        ]);

        echo json_encode(['success' => true]);
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}
?>