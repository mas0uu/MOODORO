<?php
// user_info.php

// Database credentials
$localhost = 'localhost';
$dbname = 'moodoro';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$localhost;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Connection failed. Please try again later.");
}

if (isset($_SESSION['user_id'])) {
    $user_id = $_SESSION['user_id'];

    // Fetch first name from user_information table
    $fname = $pdo->prepare("SELECT first_name FROM user_information WHERE user_id = ?");
    $fname->execute([$user_id]);
    $name = $fname->fetch(PDO::FETCH_ASSOC);

    // Fetch email from user_credentials table
    $email = $pdo->prepare("SELECT email FROM user_credentials WHERE user_id = ?");
    $email->execute([$user_id]);
    $usermail = $email->fetch(PDO::FETCH_ASSOC);
} else {
    // If user is not logged in, redirect or handle accordingly
    $name = null;
    $usermail = null;
}
?>
