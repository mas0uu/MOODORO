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


    if (isset($_SESSION['user_id'])) {
        $user_id = $_SESSION['user_id'];


        $query = "SELECT SUM(time_taken) AS total_minutes FROM task WHERE user_id = :user_id";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
        $stmt->execute();
        $result = $stmt->fetch(PDO::FETCH_ASSOC);


        $totalMinutes = $result['total_minutes'] ?? 0;
        $totalHours = $totalMinutes / 60;


        echo json_encode([
            'total_hours' => round($totalHours, 2), 
        ]);
    } else {
        echo json_encode(['error' => 'User not authenticated']);
    }
} catch (PDOException $e) {
    echo json_encode(['error' => 'Connection failed: ' . $e->getMessage()]);
    exit();
}
?>