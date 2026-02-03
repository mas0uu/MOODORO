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