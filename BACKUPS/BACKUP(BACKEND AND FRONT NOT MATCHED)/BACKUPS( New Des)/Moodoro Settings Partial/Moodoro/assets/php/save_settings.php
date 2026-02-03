<?php
// Database connection (replace these with your actual database details)
$host = 'localhost';
$db = 'moodoro'; // Replace with your database name
$user = 'root'; // Replace with your database username
$pass = ''; // Replace with your database password

// Create a PDO instance
try {
    $pdo = new PDO("mysql:host=$host;dbname=$db", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo 'Connection failed: ' . $e->getMessage();
    exit;
}

// Get POST data (timer settings and selected theme)
$userId = $_POST['userId']; // The user ID to save settings for
$workInterval = $_POST['workInterval']; // The selected work interval (e.g., '25', '30', '45', '60')
$shortBreak = $_POST['shortBreak']; // The selected short break (e.g., '1', '2', '3', '4', etc.)
$longBreak = $_POST['longBreak']; // The selected long break (e.g., '15', '25', '30')
$autoPomodoro = $_POST['autoPomodoro']; // Whether auto-pomodoro is enabled
$autoBreak = $_POST['autoBreak']; // Whether auto-break is enabled
$themeId = $_POST['themeId']; // The selected theme ID

// SQL query to save the timer settings in `timer_settings`
$sqlTimerSettings = "UPDATE timer_settings 
                     SET work_interval = :workInterval, short_break = :shortBreak, 
                         long_break = :longBreak, auto_pomodoro = :autoPomodoro, auto_break = :autoBreak
                     WHERE user_id = :userId";

// Prepare and execute the query for timer settings
$stmtTimerSettings = $pdo->prepare($sqlTimerSettings);
$stmtTimerSettings->bindParam(':workInterval', $workInterval, PDO::PARAM_STR);
$stmtTimerSettings->bindParam(':shortBreak', $shortBreak, PDO::PARAM_STR);
$stmtTimerSettings->bindParam(':longBreak', $longBreak, PDO::PARAM_STR);
$stmtTimerSettings->bindParam(':autoPomodoro', $autoPomodoro, PDO::PARAM_INT);
$stmtTimerSettings->bindParam(':autoBreak', $autoBreak, PDO::PARAM_INT);
$stmtTimerSettings->bindParam(':userId', $userId, PDO::PARAM_INT);

// SQL query to save the visual style settings in `visual_style_settings`
$sqlVisualStyleSettings = "UPDATE visual_style_settings 
                           SET theme_id = :themeId
                           WHERE user_id = :userId";

// Prepare and execute the query for visual style settings
$stmtVisualStyleSettings = $pdo->prepare($sqlVisualStyleSettings);
$stmtVisualStyleSettings->bindParam(':themeId', $themeId, PDO::PARAM_INT);
$stmtVisualStyleSettings->bindParam(':userId', $userId, PDO::PARAM_INT);

// Execute both queries
try {
    $pdo->beginTransaction();
    
    $stmtTimerSettings->execute();
    $stmtVisualStyleSettings->execute();
    
    $pdo->commit();
    echo json_encode(['status' => 'success']);
} catch (Exception $e) {
    $pdo->rollBack();
    echo json_encode(['status' => 'error', 'message' => 'Failed to save settings: ' . $e->getMessage()]);
}
?>
