<?php

$localhost = 'localhost';
$dbname = 'moodoro';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$localhost;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}

$error = "";

if (isset($_POST['register'])) {
    $email = $_POST['email'];
    $password = password_hash($_POST['password'], PASSWORD_BCRYPT);
    $lastname = $_POST['last_name'];
    $firstname = $_POST['first_name'];
    $middlename = $_POST['middle_name'];

    $sqlCheckEmail = "SELECT user_id, deleted_at FROM user_credentials WHERE email = ?";
    $stmtCheckEmail = $pdo->prepare($sqlCheckEmail);
    $stmtCheckEmail->execute([$email]);
    $userRecords = $stmtCheckEmail->fetchAll(PDO::FETCH_ASSOC);

    $activeAccountExists = false;

    foreach ($userRecords as $userRecord) {
        if ($userRecord['deleted_at'] === null) {
            $activeAccountExists = true;
            break;
        }
    }

    if ($activeAccountExists) {
        // Redirect with an error flag
        header("Location: ../../registration.html?error=true");
        exit;
    } else {
        try {
            $pdo->beginTransaction();

            // Insert into user_credentials
            $sqlCredentials = "INSERT INTO user_credentials (email, password) VALUES (?, ?)";
            $stmtCredentials = $pdo->prepare($sqlCredentials);
            if (!$stmtCredentials->execute([$email, $password])) {
                throw new Exception("Failed to register user credentials.");
            }

            // Get the generated user_id
            $userId = $pdo->lastInsertId();

            // Insert into user_information
            $sqlInfo = "INSERT INTO user_information (user_id, first_name, middle_name, last_name) VALUES (?, ?, ?, ?)";
            $stmtInfo = $pdo->prepare($sqlInfo);
            if (!$stmtInfo->execute([$userId, $firstname, $middlename, $lastname])) {
                throw new Exception("Failed to save user information.");
            }

            // Insert into setting with default values
            $sqlsetting = "INSERT INTO setting (user_id, work_interval, short_break, long_break, theme_id) VALUES (?, ?, ?, ?, ?)";
            $stmtsetting = $pdo->prepare($sqlsetting);
            if (!$stmtsetting->execute([$userId, 25, 5, 15, 3])) {
                throw new Exception("Failed to save default settings.");
            }
            $pdo->commit();
            header("Location: ../../login.html");
            exit;
        } catch (Exception $e) {
            $pdo->rollBack();
            // Redirect with a generic error
            header("Location: ../../registration.html?error=true");
            exit;
        }
    }
}
?>
