<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);


// Start the session
session_start();

// Database connection
$servername = "localhost";
$username = "root"; // change with your DB username
$password = ""; // change with your DB password
$dbname = "moodoro"; // your database name

// Check if user_id is set in the session
if (isset($_SESSION['user_id'])) {
    $user_id = $_SESSION['user_id'];  // Get user_id from session
} else {
    die("User is not logged in.");
}

try {
    // Create PDO connection
    $dsn = "mysql:host=$servername;dbname=$dbname";
    $pdo = new PDO($dsn, $username, $password);
    
    // Set the PDO error mode to exception
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}

// SQL query to get tasks for the specified user
$sql = "SELECT task_id AS task_id, task_description AS name, pomodoro_count AS pomodoros, start_mood_id, is_done, cleared_at FROM task WHERE user_id = :user_id AND is_done = false AND cleared_at IS NULL LIMIT 1";

// Prepare the query
$stmt = $pdo->prepare($sql);

// Bind the user_id parameter to the prepared statement
$stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);

// Execute the query
$stmt->execute();

// Fetch all tasks for the specific user
$tasks = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Close the connection (not necessary in PDO but good practice)
$pdo = null;

// Return tasks as JSON, even if empty
echo json_encode($tasks);
?>
