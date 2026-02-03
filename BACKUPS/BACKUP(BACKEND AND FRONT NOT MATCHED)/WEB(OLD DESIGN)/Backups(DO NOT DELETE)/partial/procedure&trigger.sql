DELIMITER //

-- Trigger for Account Registration (after a new record is inserted into user_credentials)
CREATE TRIGGER after_user_insert
AFTER INSERT ON user_credentials
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (user_id, activity_details, timestamp)
    VALUES (NEW.user_id, CONCAT('@', SUBSTRING_INDEX(NEW.email, '@', 1), ' successfully created an account'), NOW());
END //

-- Trigger for Account Deletion (after a record is deleted from user_credentials)
CREATE TRIGGER after_user_delete
AFTER DELETE ON user_credentials
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (user_id, activity_details, timestamp)
    VALUES (OLD.user_id, CONCAT('@', SUBSTRING_INDEX(OLD.email, '@', 1), ' account marked as deleted'), NOW());
END //


-- Stored Procedure for Logging Login Activity
CREATE PROCEDURE log_user_login(IN input_user_id INT)
BEGIN
    DECLARE user_email VARCHAR(255);
    
    -- Fetch the email associated with the user_id, ensuring the account is not marked as deleted
    SELECT SUBSTRING_INDEX(email, '@', 1) INTO user_email
    FROM user_credentials
    WHERE user_id = input_user_id AND deleted_at IS NULL;

    -- Log the login activity
    IF user_email IS NOT NULL THEN
        INSERT INTO audit_log (user_id, activity_details, timestamp)
        VALUES (input_user_id, CONCAT('@', user_email, ' successfully logged in'), NOW());
    ELSE
        INSERT INTO audit_log (user_id, activity_details, timestamp)
        VALUES (input_user_id, 'User logged in successfully', NOW());
    END IF;
END //

-- Stored Procedure for Logging Logout Activity
CREATE PROCEDURE log_user_logout(IN input_user_id INT)
BEGIN
    DECLARE user_email VARCHAR(255);

    -- Fetch the email associated with the user_id, ensuring the account is not marked as deleted
    SELECT SUBSTRING_INDEX(email, '@', 1) INTO user_email
    FROM user_credentials
    WHERE user_id = input_user_id AND deleted_at IS NULL;

    -- Log the logout activity
    IF user_email IS NOT NULL THEN
        INSERT INTO audit_log (user_id, activity_details, timestamp)
        VALUES (input_user_id, CONCAT('@', user_email, ' successfully logged out'), NOW());
    ELSE
        INSERT INTO audit_log (user_id, activity_details, timestamp)
        VALUES (input_user_id, 'User logged out successfully', NOW());
    END IF;
END //

-- Reset delimiter to default
DELIMITER ;
