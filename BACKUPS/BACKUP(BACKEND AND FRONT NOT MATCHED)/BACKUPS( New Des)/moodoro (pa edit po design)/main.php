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
    } else {
        // If not logged in, redirect to login page
        header("Location: login.php");
        exit(); // Make sure no further code is executed
    }
    ?>
    
<div class="main-container">
    <div class="container">

        <div class="left-column">
                <div class="menu">
                    <button id="work-interval" class="menu-item" onclick="activateMenuItem(event, workInterval)">POMODORO</button>
                    <button id="short-break" class="menu-item" onclick="activateMenuItem(event, shortBreak)">SHORT BREAK</button>
                    <button id="long-break" class="menu-item" onclick="activateMenuItem(event, longBreak)">LONG BREAK</button>
                </div>
                    
                <div id="timer" class="timer">25:00</div>
                    <div class="time-labels">
                        <div id="minutes" class="minutes">MINUTES</div>
                        <div id="seconds" class="seconds">SECONDS</div>
                    </div>

                    <div class="button-container">
                        <button class="cancel-button" onclick="cancelTimer()" style="display: none;"><b>CANCEL</b></button>
                        <button id = "startButton" class="start-button"  onclick="toggleTimer()"><b>START</b></button>
                        <!-- FOR API TESTING -->
                        <!-- <button id = "startButton" class="start-button"  onclick="openMoodDetectionNotice()"><b>START</b></button> -->
                    </div>
        </div>

        <div class="right-column">
                    
                    <div class="tasks-label">
                        <p>TASKS</p>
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

        <script src="assets/script/main-script.js"></script>
        <script src="assets/script/tasks-script.js"></script>

</body>

<!-- PART NG MOOD ETONG SA BABA -->

<script>
          const video = document.getElementById("video");
          const captureButton = document.getElementById("capture");
          const retakeButton = document.getElementById("mr-againButton");
          const myImg = document.getElementById("myImg");
          const outputDiv = document.getElementById("output");
    
          let stream;
    
          // Load face-api.js models
          Promise.all([
            faceapi.nets.ssdMobilenetv1.loadFromUri('./models'),
            faceapi.nets.faceLandmark68Net.loadFromUri('./models'),
            faceapi.nets.faceExpressionNet.loadFromUri('./models'),
          ]).catch((err) => {
            console.error("Error loading models: ", err);
          });
    
          // Start video stream
          function startVideo() {
            navigator.mediaDevices
              .getUserMedia({ video: true })
              .then((userStream) => {
                stream = userStream;
                video.srcObject = userStream;
              })
              .catch((err) => {
                console.error("Error accessing the camera: ", err);
              });
          }
    
          // Capture photo and process it
          captureButton.addEventListener("click", async () => {
            // Create a canvas to capture the image from the video feed
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
    
            // Draw the current video frame on the canvas
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
            // Stop the video stream and hide the video element
            const tracks = stream.getTracks();
            tracks.forEach(track => track.stop());  // Stop all video tracks
            video.style.display = "none";  // Hide the video feed
            captureButton.style.display = "none";  // Hide the capture button
            retakeButton.style.display = "block";  // Show the retake button
    
            // Wait a moment before processing the image
            await new Promise((resolve) => setTimeout(resolve, 100)); // Short delay to allow canvas to stabilize
    
            // Process the captured image with face-api.js
            const imageData = canvas.toDataURL("image/png");
    
            // Hide the canvas and show the captured image after processing
            resultPhoto.src = imageData;

            // Process the captured image with face-api.js
            const imgElement = await faceapi.fetchImage(imageData);
    
            // Detect face and expressions
            const detections = await faceapi
              .detectAllFaces(imgElement, new faceapi.SsdMobilenetv1Options())
              .withFaceLandmarks()
              .withFaceExpressions();
    
            // Check if any faces are detected
            if (detections.length > 0) {
              // Extract the face expressions
              const faceExpressions = detections[0].expressions;
    
              // Create an output message
              let outputMessage = "<strong>Detected Emotion:</strong><br>";
    
              // Get the highest probability emotion
              const highestEmotion = Object.entries(faceExpressions)
                .sort(([, a], [, b]) => b - a)[0]; // Sort by highest probability
              const emotionName = highestEmotion[0]; // Name of the emotion (happy, sad, etc.)
              const emotionValue = (highestEmotion[1] * 100).toFixed(2); // Probability of the emotion
              changeIMG(emotionName)
              outputMessage += `${emotionName.charAt(0).toUpperCase() + emotionName.slice(1)}: ${emotionValue}%`;
    
              // Display the results as text
              outputDiv.innerHTML = outputMessage;
              
            } else {
              outputDiv.innerHTML = "<strong>No face detected.</strong>";
            }
          });
    
          // Retake photo functionality
          retakeButton.addEventListener("click", () => {
            // Restart the video stream
            video.style.display = "block";  // Show video feed
            captureButton.style.display = "block";  // Show capture button    
            // Restart the video stream
            startVideo();
          });



        function changeIMG(emotionName){
        if (emotionName == 'surprised'){  // 'suprised' should be a string
            var image = document.querySelector('.mood-result-icon');
            image.src = './assets/images/surprised.png';
        } else if (emotionName == 'happy'){
            var image = document.querySelector('.mood-result-icon');
            image.src = './assets/images/happy.png';
        } else if (emotionName == 'sad'){
            var image = document.querySelector('.mood-result-icon');
            image.src = './assets/images/sad.png';
        } else if (emotionName == 'neutral'){
            var image = document.querySelector('.mood-result-icon');
            image.src = './assets/images/neutral.png';
        }  else if (emotionName == 'disgust'){
            var image = document.querySelector('.mood-result-icon');
            image.src = './assets/images/disgust.png';
        }  else if (emotionName == 'angry'){
            var image = document.querySelector('.mood-result-icon');
            image.src = './assets/images/angry.png';
        } else if  (emotionName == 'fearful'){
            var image = document.querySelector('.mood-result-icon');
            image.src = './assets/images/fearful.png';
        }


        } 
</script>

</html>
