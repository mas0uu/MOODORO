<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Moodoro: A platform to manage your moods and tasks!">
    <meta name="keywords" content="mood, settings, report, user">
    <title>Moodoro</title>
    <link rel="stylesheet" href="main-styles.css">
    <link rel="stylesheet" href="tasks-styles.css">
</head>

<body>
    <div class="header"> 
        <div class="moodoro">moodoro</div> 
            <nav> 
                <ul>
                    <li><img src="images/report-icon.png" class="report-icon" alt="Report" onclick="openWindow('reportWindow')"></li>
                    <li><img src="images/settings-icon.png" class="settings-icon" alt="Settings" onclick="openWindow('settingsWindow')"></li>
                    <li><img src="images/user-icon.png" class="user-icon" alt="User" onclick="openWindow('userWindow')"></li>
                </ul>
            </nav>
    </div>

    <?php
    session_start();
        include 'settings.html';
        include 'user.html';
        include 'report.php';
    ?>
    
<div class="main-container">
    <div class="container">
        <div class="left-column">
            <div class="rounded-box">
                <div class="menu">
                    <button class="menu-item" onclick="activateMenuItem(event, 25 * 60)">POMODORO</button>
                    <button class="menu-item" onclick="activateMenuItem(event, 5 * 60)">SHORT BREAK</button>
                    <button class="menu-item" onclick="activateMenuItem(event, 10 * 60)">LONG BREAK</button>
                </div>
                    
                <div id="timer" class="timer">25:00</div>
                    <div class="time-labels">
                        <div id="minutes" class="minutes">MINUTES</div>
                        <div id="seconds" class="seconds">SECONDS</div>
                    </div>

                    <div class="button-container">
                        <button class="cancel-button" onclick="cancelTimer()" style="display: none;"><b>CANCEL</b></button>
                        <button class="start-button" onclick="toggleTimer()"><b>START</b></button>
                    </div>
            </div>
        </div>

        <div class="right-column">
            <div class="tasks-box">
                <div class="rounded-box">
                    
                    <div class="tasks-label">
                        <h2>TASKS</h2>
                        <button class="clear-button" onclick="showConfirmWindow()"><b>CLEAR TASK LIST</b></button>
                    </div>
                    

                    <div class="tasks-container">
                        <div class="tasks">
                            <div id="taskList" class="tasks-list"></div>    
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

<div id="confirmWindow2" class="confirm-window2">
    <div class="confirm-window-content">
        <h4>Are you sure you want to clear your task list? All tasks will be permanently deleted and cannot be restored.</h4>
             
        <div class="button-group">  
            <button id="confirmClearButton" onclick="confirmClearTaskList()">CONTINUE</button>
            <button id="cancelClearButton" onclick="closeWindow('confirmWindow2')">CANCEL</button>
        </div>
    </div>
</div>

<div id="confirmWindow3" class="confirm-window3">
    <div class="confirm-window-content">
        <h4>You have unsaved changes. Any unsaved changes will be lost.</h4>
             
        <div class="button-group">  
            <button id="confirmUnsavedChangesButton" onclick="confirmUnsavedChanges()">CONTINUE</button>
            <button id="cancelUnsavedChangesButton" onclick="closeWindow('confirmWindow3')">CANCEL</button>
        </div>
    </div>
</div>

        <script src="main-script.js"></script>
        <script src="tasks-script.js"></script>

</body>
</html>
