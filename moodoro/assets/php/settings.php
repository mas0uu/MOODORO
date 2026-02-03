<?php
session_start();
header('Access-Control-Allow-Methods: POST, GET');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'User not logged in.']);
    exit;
}

$dsn = 'mysql:host=localhost;dbname=moodoro;charset=utf8mb4';
$username = 'root';
$password = '';

try {
    $pdo = new PDO($dsn, $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $userId = $_SESSION['user_id'];

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Fetch user settings
        $stmt = $pdo->prepare("SELECT work_interval, short_break, long_break, theme_id FROM setting WHERE user_id = :user_id");
        $stmt->execute([':user_id' => $userId]);
        $setting = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($setting) {
            echo json_encode(['success' => true, 'setting' => $setting]);
        } else {
            echo json_encode(['success' => false, 'message' => 'No setting found.']);
        }
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Update user settings
        $input = json_decode(file_get_contents('php://input'), true);
        $themeId = intval(substr($input['selectedTheme'], -1));

        $stmt = $pdo->prepare("
            UPDATE setting SET work_interval = :work_interval, short_break = :short_break, long_break = :long_break, theme_id = :theme_id WHERE user_id = :user_id;
        ");

        $stmt->execute([
            ':user_id' => $userId,
            ':work_interval' => $input['workInterval'],
            ':short_break' => $input['shortBreak'],
            ':long_break' => $input['longBreak'],
            ':theme_id' => $themeId
        ]);

        echo json_encode(['success' => true, 'message' => 'Settings saved successfully.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    }
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>