<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Moodoro: A platform to manage your moods and tasks!">
    <meta name="keywords" content="mood, settings, report, user">
    <title>Moodoro</title>
    <link rel="stylesheet" href="assets/styles/main-styles.css">
    <link rel="stylesheet" href="assets/styles/tasks-styles.css">
    <script src="assets/script/main-script.js"></script>
</head>

<body>
    <div class="header"> 
        <div class="moodoro">moodoro</div> 
            <nav> 
                <ul>
                    <li><img src="assets/images/report-icon.png" class="report-icon" alt="Report" onclick="openWindow('reportWindow')"></li>
                    <li><img src="assets/images/settings-icon.png" class="main-settings-icon" alt="Settings" onclick="openWindow('settingsWindow')"></li>
                    <li><img src="assets/images/user-icon.png" class="user-icon" alt="User" onclick="openWindow('userWindow')"></li>
                </ul>
            </nav>
    </div>

    <?php
    session_start();
    if (isset($_SESSION['user_id'])) {
        include 'settings.html';
        include 'user.php';
        include 'report.html';
        include 'mood-detection-notice.html';
        include 'mood-capture.html';
        include 'mood-result.html';
        include 'mood-hooray.html';
        include 'mood-retake-notice.html';
    } else {
        // If not logged in, redirect to login page
        header("Location: login.html");
        exit(); // Make sure no further code is executed
    }
    ?>
    
<div class="main-container">
    <div class="container">

        <div class="left-column">
                <div class="menu">
                    <button id="work-interval" class="menu-item">POMODORO</button>
                    <button id="short-break" class="menu-item">SHORT BREAK</button>
                    <button id="long-break" class="menu-item">LONG BREAK</button>
                </div>
                    
                <div id="timer" class="timer">25:00</div>
                    <div class="time-labels">
                        <div id="minutes" class="minutes">MINUTES</div>
                        <div id="seconds" class="seconds">SECONDS</div>
                    </div>

                    <div class="button-container">
                        <button class="cancel-button" onclick="cancelTimer()" style="display: none;"><b>CANCEL</b></button>
                        <button id = "startButton" class="start-button"  onclick="startScript()"><b>START</b></button>
                    </div>
        </div>

        <div class="right-column">
                    
                    <p class="tasks-label">TASKS</p>
                
                        <div class="tasks">
                            
                            <div id="currentTasksList" class="tasks-list">
                                <p>Current Task</p>  
                                <hr class="task-separator">
                            </div>
                            
                            <div id="incomingTasksList" class="tasks-list"> 
                                <div class="spacer">
                                    <p>Incoming Tasks</p>  
                                    <button class="clear-button" onclick="showConfirmWindow()"><b>CLEAR TASK LIST</b></button>
                                    <hr class="task-separator">
                                </div>
                                
                            </div>

                        </div>

                        <div class="add-task-container">
                            <form id="addTaskForm" onsubmit="addTask(event)">
                                <div class="task-name-input">
                                    <input type="text" id="taskName" placeholder="Enter task name" required>
                                </div>

                                <div class="task-inputs">
                                    <label for="pomodoroCount" class="pomodorolabel">Pomodoros:</label>
                                    <input type="number" id="pomodoroCount" min="1" max="20" value="1" required>
                                    <button type="submit">Add</button>
                                </div>
                            </form>
                        </div>          
        </div>
    </div>
</div>

<div id="confirmWindow" class="confirm-window">
    <div class="confirm-window-content">
        <h4>Are you sure you want to delete this task? This will be permanently deleted and cannot be restored.</h4>
             
        <div class="button-group">  
            <button id="confirmDeleteButton" onclick="confirmDeleteTask()">CONTINUE</button>
            <button id="cancelDeleteButton" onclick="closeWindow('confirmWindow')">CANCEL</button>
        </div>
    </div>
</div>

<div id="confirmWindow2" class="confirm-window">
    <div class="confirm-window-content">
        <h4>Are you sure you want to clear your task list? All tasks will be permanently deleted and cannot be restored.</h4>
             
        <div class="button-group">  
            <button id="confirmClearButton" onclick="confirmClearTaskList()">CONTINUE</button>
            <button id="cancelClearButton" onclick="closeWindow('confirmWindow2')">CANCEL</button>
        </div>
    </div>
</div>

<div id="confirmWindow3" class="confirm-window">
    <div class="confirm-window-content">
        <h4>You have unsaved changes. Any unsaved changes will be lost.</h4>
             
        <div class="button-group">  
            <button id="confirmUnsavedChangesButton" onclick="confirmUnsavedChanges()">CONTINUE</button>
            <button id="cancelUnsavedChangesButton" onclick="closeWindow('confirmWindow3')">CANCEL</button>
        </div>
    </div>
</div>  

<div id="confirmWindow4" class="confirm-window">
    <div class="confirm-window-content">
        <h4>Are you sure you want to mark this task as complete?</h4>
             
        <div class="button-group">  
            <button id="confirmCompleteTaskButton" onclick="confirmCompleteTaskButton()">CONTINUE</button>
            <button id="cancelCompleteTaskButton" onclick="closeWindow('confirmWindow4')">CANCEL</button>
        </div>
    </div>
</div>  
        <script src="assets/script/settings-script.js"></script>

        <script src="assets/script/tasks-script.js"></script>
        <script src="assets/script/mood.js"></script>
        <script src="assets/script/report-script.js"></script>
</body>
</html>
