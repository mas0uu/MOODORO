<?php
session_start(); // Start the session to retrieve the user_id from the session

header('Content-Type: application/json');

// Database connection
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

// Check if the user is logged in (assuming user_id is stored in session)
if (isset($_SESSION['user_id'])) {
    $user_id = $_SESSION['user_id']; // Get the logged-in user's ID

    // Fetch logs specific to the logged-in user
    $stmt = $pdo->prepare("SELECT log_id, activity_details, timestamp FROM audit_log WHERE user_id = :user_id ORDER BY timestamp DESC");
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    $stmt->execute();
    $logs = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Return the logs as a JSON response
    echo json_encode($logs);
} else {
    echo json_encode(['error' => 'User not authenticated']);
}
?>
