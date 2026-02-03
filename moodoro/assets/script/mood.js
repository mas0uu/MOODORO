window.endtimeLeft = 0;
const video = document.getElementById("video");
const captureButton = document.getElementById("capture");
const retakeButton = document.getElementById("mr-againButton");
const myImg = document.getElementById("myImg");
const outputDiv = document.getElementById("output");

let stream;

// Load face-api.js models
Promise.all([
  faceapi.nets.ssdMobilenetv1.loadFromUri('./assets/models'),
  faceapi.nets.faceLandmark68Net.loadFromUri('./assets/models'),
  faceapi.nets.faceExpressionNet.loadFromUri('./assets/models'),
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


function saveMood() {
  const pomodoro_count = tasks[0].pomodoros;
  const output = document.getElementById('output').textContent; // Get the mood from the output element
  const task_id = tasks[0].task_id; // Get the task description from currentTask
  const mood = output.split(":"); // Assuming output is in the format "Mood: <mood_name>"
  let time_taken;

  if (endtimeLeft > 0){
    time_taken = endtimeLeft;
  } else{
    time_taken = 0;
  }
  // Check if the mood value is valid after splitting (e.g., "happy" from "Mood: happy")
  if (mood.length < 2) {
      alert('Invalid mood format');
      return;
  }

  // Create a FormData object to send the data
  const formData = new FormData();
  formData.append('mood', mood[1].trim()); // mood[1] should be the mood name after the ":"
  formData.append('task_id', task_id); // Sending task id
  formData.append('pomodoro_count', pomodoro_count); 
  formData.append('mood_type', mood_type);
  formData.append('time_taken', time_taken);

  // Send the mood data to the server
  fetch('./assets/php/mood-result.php', {
      method: 'POST',
      body: formData,
  })
  .then(response => response.json())  // Parse response as JSON
  .then(data => {
      if (data.success) {
          // Hide the mood result window and show the Hooray window
          document.getElementById('moodResultWindow').style.display = 'none';
          document.getElementById('moodHoorayWindow').style.display = 'block';
          endtimeLeft = 0;
          // Hide the Hooray window after 1 second
          setTimeout(function() {
              document.getElementById('moodHoorayWindow').style.display = 'none';

          }, 1000);

          //Refresh the table
          refreshMoodReport();
      } else {
          alert('Error: ' + data.message);
      }
  })
  .catch(error => {
      console.error('Error:', error);
      alert('An error occurred while saving the mood.');
  });

  const outputValue = document.getElementById('output');
  outputValue.innerHTML = ''; // Clear the content of the output div

  if(mood_type == "end"){
    const currentTaskElement = document.querySelector('#currentTasksList .current-task-container');
    currentTaskElement.style.transition = "opacity 0.5s ease-out";
    currentTaskElement.style.opacity = "0";

    // Reset the timer and button UI regardless of whether the timer is running or not
    clearInterval(timer); // Stop the timer
    timer = null; // Reset the timer variable
    timeLeft = workInterval; // Reset to default work interval
    currentMode = 'pomodoro'; // Reset the current timer state
    updateTimerDisplay(); // Update the UI with the reset timer
    document.querySelector('.start-button').textContent = 'START'; // Reset the button text
    document.querySelector('.cancel-button').style.display = 'none'; // Hide the cancel button
    isRunning = false; // Set the timer state to not running
    autoActivateMenuItem('.menu-item:nth-child(1)');

    setTimeout(() => {
        tasks.shift(); // Remove the completed task from the list
        renderTasks(); // Re-render the tasks list
    }, 500);

  }else if(mood_type == "retake"){
    if(tasks[0].pomodoros == 0){
        mood_type = "end";
        setTimeout(() => {
          openMoodDetectionNotice();
          document.getElementById("mood_type").innerText = "End Mood Detection Notice";
      }, 2000); // Delay of 2 second
    } else if (tasks[0].pomodoros > 0){
      setTimeout(() => {toggleTimer()},100);
    }
  }else if(pomodoro_count > 0){
    const audio = new Audio('assets/sounds/sound-start.mp3');
    audio.play();    
    toggleTimer();
  } else{
    mood_type = "end";
    setTimeout(() => {
        openMoodDetectionNotice();
        document.getElementById("mood_type").innerText = "End Mood Detection Notice";
    }, 2000); // Delay of 2 second
  }
}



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


  function captureAgain() {
    // Show the capture window and hide the result window
    document.getElementById('moodCaptureWindow').style.display = 'block'; 
    document.getElementById('moodResultWindow').style.display = 'none'; 
  
    // Reset output value
    const output = document.getElementById('output');
    output.innerHTML = ''; // Clear the content of the output div
    
    const loading = document.getElementById("loading");
    const results = document.getElementById("results");
    loading.style.display = "block"; // Hide the loading div
    results.style.display = "none"; // Show the results div


    const button = document.getElementById("button-group");
    button.classList.add("hidden"); // Hide the button group
  }
  


// Mood Detection
function openMoodDetectionNotice() {
  const moodDNWindow = document.getElementById('moodDNContainer');
  if (moodDNWindow) moodDNWindow.style.display = 'flex'; // Show mood detection notice
}


