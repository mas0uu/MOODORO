-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 20, 2024 at 12:59 PM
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

DELIMITER $$
--
-- Procedures
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `log_user_login` (IN `user_id` INT)   BEGIN
    INSERT INTO audit_log (user_id, activity_type, activity_details, timestamp)
    VALUES (user_id, 'Login', 'User logged in', NOW());
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `log_user_logout` (IN `user_id` INT)   BEGIN
    INSERT INTO audit_log (user_id, activity_type, activity_details, timestamp)
    VALUES (user_id, 'Logout', 'User logged out', NOW());
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `alert_settings`
--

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

CREATE TABLE `mood` (
  `mood_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `task_details` text DEFAULT NULL,
  `start_mood` varchar(10) NOT NULL,
  `start_date` datetime DEFAULT NULL,
  `end_mood` varchar(10) NOT NULL,
  `end_date` datetime DEFAULT NULL,
  `mood_date` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sound_settings`
--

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
-- Table structure for table `themes`
--

CREATE TABLE `themes` (
  `theme_id` int(11) NOT NULL,
  `colors` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `timer_settings`
--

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
DELIMITER $$
CREATE TRIGGER `after_user_delete` AFTER DELETE ON `user_credentials` FOR EACH ROW BEGIN
    INSERT INTO audit_log (user_id, activity_type, activity_details, timestamp)
    VALUES (OLD.user_id, 'Account Deleted', 'User account deleted', NOW());
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `after_user_insert` AFTER INSERT ON `user_credentials` FOR EACH ROW BEGIN
    INSERT INTO audit_log (user_id, activity_type, activity_details, timestamp)
    VALUES (NEW.user_id, 'Account Created', CONCAT('New user registered with email ', NEW.email), NOW());
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `user_information`
--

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
  ADD PRIMARY KEY (`mood_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `sound_settings`
--
ALTER TABLE `sound_settings`
  ADD PRIMARY KEY (`sound_id`),
  ADD KEY `user_id` (`user_id`);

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
-- AUTO_INCREMENT for table `mood`
--
ALTER TABLE `mood`
  MODIFY `mood_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sound_settings`
--
ALTER TABLE `sound_settings`
  MODIFY `sound_id` int(11) NOT NULL AUTO_INCREMENT;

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
-- Constraints for table `mood`
--
ALTER TABLE `mood`
  ADD CONSTRAINT `mood_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `user_credentials` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `sound_settings`
--
ALTER TABLE `sound_settings`
  ADD CONSTRAINT `sound_settings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user_credentials` (`user_id`);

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
