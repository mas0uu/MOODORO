-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 07, 2024 at 01:16 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `moodoro`
--
CREATE DATABASE IF NOT EXISTS `moodoro` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `moodoro`;

DELIMITER $$
--
-- Procedures
--
DROP PROCEDURE IF EXISTS `log_user_login`$$
CREATE DEFINER=`root`@`localhost` PROCEDURE `log_user_login` (IN `input_user_id` INT)   BEGIN
    DECLARE user_email VARCHAR(255);
    
    -- Fetch the email associated with the user_id, ensuring the account is not marked as deleted
    SELECT email INTO user_email
    FROM user_credentials
    WHERE user_id = input_user_id AND deleted_at IS NULL;

    -- Log the login activity
    IF user_email IS NOT NULL THEN
        INSERT INTO audit_log (user_id, activity_details, timestamp)
        VALUES (input_user_id, CONCAT(user_email, ' successfully logged in'), NOW());
    ELSE
        INSERT INTO audit_log (user_id, activity_details, timestamp)
        VALUES (input_user_id, 'User logged in successfully', NOW());
    END IF;
END$$

DROP PROCEDURE IF EXISTS `log_user_logout`$$
CREATE DEFINER=`root`@`localhost` PROCEDURE `log_user_logout` (IN `input_user_id` INT)   BEGIN
    DECLARE user_email VARCHAR(255);

    -- Fetch the email associated with the user_id, ensuring the account is not marked as deleted
    SELECT email INTO user_email
    FROM user_credentials
    WHERE user_id = input_user_id AND deleted_at IS NULL;

    -- Log the logout activity
    IF user_email IS NOT NULL THEN
        INSERT INTO audit_log (user_id, activity_details, timestamp)
        VALUES (input_user_id, CONCAT(user_email, ' successfully logged out'), NOW());
    ELSE
        INSERT INTO audit_log (user_id, activity_details, timestamp)
        VALUES (input_user_id, 'User logged out successfully', NOW());
    END IF;
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `alert_settings`
--

DROP TABLE IF EXISTS `alert_settings`;
CREATE TABLE `alert_settings` (
  `alert_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `pomodoro_start` tinyint(1) DEFAULT 0,
  `pomodoro_end` tinyint(1) DEFAULT 0,
  `task_due` tinyint(1) DEFAULT 0,
  `break_start` tinyint(1) DEFAULT 0,
  `break_end` tinyint(1) DEFAULT 0,
  `repeat_alerts` int(11) NOT NULL,
  `reminder_notification` time DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `audit_log`
--

DROP TABLE IF EXISTS `audit_log`;
CREATE TABLE `audit_log` (
  `log_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `activity_details` text NOT NULL,
  `timestamp` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `mood`
--

DROP TABLE IF EXISTS `mood`;
CREATE TABLE `mood` (
  `mood_id` int(11) NOT NULL,
  `mood_name` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `mood`
--

INSERT INTO `mood` (`mood_id`, `mood_name`) VALUES
(1, 'Surprised'),
(2, 'Happy'),
(3, 'Sad'),
(4, 'Neutral'),
(5, 'Disgust'),
(6, 'Angry'),
(7, 'Fearful');

-- --------------------------------------------------------

--
-- Table structure for table `sound_settings`
--

DROP TABLE IF EXISTS `sound_settings`;
CREATE TABLE `sound_settings` (
  `sound_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `timer_end` enum('1','2','3') NOT NULL,
  `timer_start` enum('1','2','3') NOT NULL,
  `alarm` enum('1','2','3') NOT NULL,
  `clock_sound` tinyint(1) NOT NULL DEFAULT 0,
  `ticking` enum('15','20','30') NOT NULL,
  `volume_end` enum('1','2','3','4','5','6','7','8','9','10') NOT NULL,
  `volume_start` enum('1','2','3','4','5','6','7','8','9','10') NOT NULL,
  `volume_alarm` enum('1','2','3','4','5','6','7','8','9','10') NOT NULL,
  `volume_ticking` enum('1','2','3','4','5','6','7','8','9','10') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `task`
--

DROP TABLE IF EXISTS `task`;
CREATE TABLE `task` (
  `task_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `start_mood_id` int(11) DEFAULT NULL,
  `start_mood_time` datetime DEFAULT NULL,
  `end_mood_id` int(11) DEFAULT NULL,
  `end_mood_time` datetime DEFAULT NULL,
  `task_description` text NOT NULL,
  `is_done` tinyint(1) DEFAULT 0,
  `pomodoro_count` int(11) DEFAULT 0,
  `cleared_at` datetime DEFAULT NULL,
  `time_taken` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `themes`
--

DROP TABLE IF EXISTS `themes`;
CREATE TABLE `themes` (
  `theme_id` int(11) NOT NULL,
  `colors` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `timer_settings`
--

DROP TABLE IF EXISTS `timer_settings`;
CREATE TABLE `timer_settings` (
  `timer_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `work_interval` enum('25','30','45','60') NOT NULL,
  `short_break` enum('1','2','3','4','5','6','7','8','9','10') NOT NULL,
  `long_break` enum('15','25','30') NOT NULL,
  `auto_pomodoro` tinyint(1) NOT NULL DEFAULT 0,
  `auto_break` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user_credentials`
--

DROP TABLE IF EXISTS `user_credentials`;
CREATE TABLE `user_credentials` (
  `user_id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `updated_at` datetime DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Triggers `user_credentials`
--
DROP TRIGGER IF EXISTS `after_user_delete`;
DELIMITER $$
CREATE TRIGGER `after_user_delete` AFTER DELETE ON `user_credentials` FOR EACH ROW BEGIN
    INSERT INTO audit_log (user_id, activity_details, timestamp)
    VALUES (OLD.user_id, CONCAT(OLD.email, ' account marked as deleted'), NOW());
END
$$
DELIMITER ;
DROP TRIGGER IF EXISTS `after_user_insert`;
DELIMITER $$
CREATE TRIGGER `after_user_insert` AFTER INSERT ON `user_credentials` FOR EACH ROW BEGIN
    INSERT INTO audit_log (user_id, activity_details, timestamp)
    VALUES (NEW.user_id, CONCAT( NEW.email, ' successfully created an account'), NOW());
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `user_information`
--

DROP TABLE IF EXISTS `user_information`;
CREATE TABLE `user_information` (
  `user_id` int(11) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `middle_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `visual_style_settings`
--

DROP TABLE IF EXISTS `visual_style_settings`;
CREATE TABLE `visual_style_settings` (
  `visual_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `time_format` text NOT NULL,
  `theme_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `alert_settings`
--
ALTER TABLE `alert_settings`
  ADD PRIMARY KEY (`alert_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `audit_log`
--
ALTER TABLE `audit_log`
  ADD PRIMARY KEY (`log_id`),
  ADD KEY `No action yet` (`user_id`);

--
-- Indexes for table `mood`
--
ALTER TABLE `mood`
  ADD PRIMARY KEY (`mood_id`);

--
-- Indexes for table `sound_settings`
--
ALTER TABLE `sound_settings`
  ADD PRIMARY KEY (`sound_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `task`
--
ALTER TABLE `task`
  ADD PRIMARY KEY (`task_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `start_mood_id` (`start_mood_id`),
  ADD KEY `end_mood_id` (`end_mood_id`);

--
-- Indexes for table `themes`
--
ALTER TABLE `themes`
  ADD PRIMARY KEY (`theme_id`);

--
-- Indexes for table `timer_settings`
--
ALTER TABLE `timer_settings`
  ADD PRIMARY KEY (`timer_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `user_credentials`
--
ALTER TABLE `user_credentials`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `user_information`
--
ALTER TABLE `user_information`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `visual_style_settings`
--
ALTER TABLE `visual_style_settings`
  ADD PRIMARY KEY (`visual_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `theme_id` (`theme_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `alert_settings`
--
ALTER TABLE `alert_settings`
  MODIFY `alert_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `audit_log`
--
ALTER TABLE `audit_log`
  MODIFY `log_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sound_settings`
--
ALTER TABLE `sound_settings`
  MODIFY `sound_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `task`
--
ALTER TABLE `task`
  MODIFY `task_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `themes`
--
ALTER TABLE `themes`
  MODIFY `theme_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `timer_settings`
--
ALTER TABLE `timer_settings`
  MODIFY `timer_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_credentials`
--
ALTER TABLE `user_credentials`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_information`
--
ALTER TABLE `user_information`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `visual_style_settings`
--
ALTER TABLE `visual_style_settings`
  MODIFY `visual_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `alert_settings`
--
ALTER TABLE `alert_settings`
  ADD CONSTRAINT `alert_settings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user_credentials` (`user_id`);

--
-- Constraints for table `audit_log`
--
ALTER TABLE `audit_log`
  ADD CONSTRAINT `No action yet` FOREIGN KEY (`user_id`) REFERENCES `user_credentials` (`user_id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Constraints for table `sound_settings`
--
ALTER TABLE `sound_settings`
  ADD CONSTRAINT `sound_settings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user_credentials` (`user_id`);

--
-- Constraints for table `task`
--
ALTER TABLE `task`
  ADD CONSTRAINT `task_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user_credentials` (`user_id`),
  ADD CONSTRAINT `task_ibfk_2` FOREIGN KEY (`start_mood_id`) REFERENCES `mood` (`mood_id`),
  ADD CONSTRAINT `task_ibfk_3` FOREIGN KEY (`end_mood_id`) REFERENCES `mood` (`mood_id`);

--
-- Constraints for table `timer_settings`
--
ALTER TABLE `timer_settings`
  ADD CONSTRAINT `timer_settings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user_credentials` (`user_id`);

--
-- Constraints for table `user_information`
--
ALTER TABLE `user_information`
  ADD CONSTRAINT `Delete Both Info` FOREIGN KEY (`user_id`) REFERENCES `user_credentials` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `visual_style_settings`
--
ALTER TABLE `visual_style_settings`
  ADD CONSTRAINT `visual_style_settings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user_credentials` (`user_id`),
  ADD CONSTRAINT `visual_style_settings_ibfk_2` FOREIGN KEY (`theme_id`) REFERENCES `themes` (`theme_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
