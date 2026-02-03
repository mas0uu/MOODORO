<?php
session_start();

// Destroy the session
session_unset();
session_destroy();  // Completely destroy the session

// Redirect to login page
header("Location: login.php");
exit();  // Ensure the script terminates here after redirect
?>
