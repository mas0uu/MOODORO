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

// Get the user ID from the request
$userId = $_GET['userId']; // The user ID to load settings for

// SQL query to load timer settings from `timer_settings`
$sqlTimerSettings = "SELECT work_interval, short_break, long_break, auto_pomodoro, auto_break 
                     FROM timer_settings 
                     WHERE user_id = :userId";

// SQL query to load visual style settings from `visual_style_settings`
$sqlVisualStyleSettings = "SELECT theme_id 
                           FROM visual_style_settings 
                           WHERE user_id = :userId";

// Prepare and execute the query for timer settings
$stmtTimerSettings = $pdo->prepare($sqlTimerSettings);
$stmtTimerSettings->bindParam(':userId', $userId, PDO::PARAM_INT);
$stmtTimerSettings->execute();

// Prepare and execute the query for visual style settings
$stmtVisualStyleSettings = $pdo->prepare($sqlVisualStyleSettings);
$stmtVisualStyleSettings->bindParam(':userId', $userId, PDO::PARAM_INT);
$stmtVisualStyleSettings->execute();

// Fetch results for both queries
$timerSettings = $stmtTimerSettings->fetch(PDO::FETCH_ASSOC);
$visualStyleSettings = $stmtVisualStyleSettings->fetch(PDO::FETCH_ASSOC);

// Check if settings were found
if ($timerSettings && $visualStyleSettings) {
    echo json_encode([
        'status' => 'success',
        'timerSettings' => $timerSettings,
        'visualStyleSettings' => $visualStyleSettings
    ]);
} else {
    echo json_encode([
        'status' => 'error',
        'message' => 'Settings not found'
    ]);
}
?>
