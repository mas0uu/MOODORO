<?php
session_start(); 

header('Content-Type: application/json');


$localhost = 'localhost';
$dbname = 'moodoro';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$localhost;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(['error' => 'Connection failed: ' . $e->getMessage()]);
    exit();
}


if (isset($_SESSION['user_id'])) {
    $user_id = $_SESSION['user_id']; 


    $stmt = $pdo->prepare("SELECT timestamp FROM audit_log WHERE user_id = :user_id ORDER BY timestamp DESC");
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    $stmt->execute();
    $logs = $stmt->fetchAll(PDO::FETCH_ASSOC);


    $dates = [];
    foreach ($logs as $log) {
        $date = date('Y-m-d', strtotime($log['timestamp'])); 
        $dates[$date] = true; 
    }

    $uniqueDays = array_keys($dates); 
    sort($uniqueDays); 


    $daysAccessed = count($uniqueDays);


    $currentStreak = 0;
    $previousDate = null;

    // Iterate through unique days in reverse to calculate streak
    for ($i = count($uniqueDays) - 1; $i >= 0; $i--) {
        $currentDate = $uniqueDays[$i];

        // If this is the first iteration, initialize streak
        if ($previousDate === null) {
            $currentStreak = 1;
        } else {
            // Check if the dates are consecutive
            $diff = strtotime($previousDate) - strtotime($currentDate);

            if ($diff === 86400) {
                $currentStreak++; // Increment streak for consecutive days
            } else {
                break; // Streak resets when a gap is found
            }
        }

        $previousDate = $currentDate;
    }

    // Return the response
    echo json_encode([
        'days_accessed' => $daysAccessed,
        'day_streak' => $currentStreak,
    ]);
} else {
    echo json_encode(['error' => 'User not authenticated']);
}
?>