let currentTask = null;
let mood_type = null;
let tasks = [];
let currentlyEditingIndex = null;  
document.addEventListener('click', handleClickOutsideEditing);
document.addEventListener('DOMContentLoaded', renderTasks);


//Load Task when User Login
document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();
    renderTasks();
});

function fetchTasks() {
    // Request will automatically use session-based user_id on the PHP server-side
    fetch('./assets/php/loadTask.php')
    .then(response => response.text())  // Change to response.text() for raw response
    .then(data => {
        console.log(data);  // Log raw response
        try {
            const jsonData = JSON.parse(data);  // Try to parse the data as JSON
            tasks = jsonData;
            renderTasks();  // Re-render tasks after loading
        } catch (error) {
            console.error('Error parsing JSON:', error);
        }
    })
    .catch(error => {
        console.error('Error loading tasks:', error);
    });
}




function addTask(event) {
    event.preventDefault();

    const taskName = document.getElementById('taskName').value;
    const pomodoroCount = parseInt(document.getElementById('pomodoroCount').value);

    const newTask = {
        name: taskName,
        pomodoros: pomodoroCount,
        completed: false
    };

    //Add task to database
    const formData = new FormData();
    formData.append('action', 'addTaskForm');
    formData.append('task_description', taskName);
    formData.append('pomodoro_count', pomodoroCount);

    // Send data to PHP via AJAX
    fetch('./assets/php/addTask.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.text())
    .then(data => {
        console.log(data); // You can show a success message here
        if (data === "Task added successfully!") {
            tasks.push(newTask);  // Add the task to the client-side list
            renderTasks();        // Re-render the tasks after successful submission
        } else {
            alert("Error: " + data); // Handle the error message from PHP
        }
    })
    .catch(error => {
        console.error('Error:', error);
    });

    document.getElementById('addTaskForm').reset();
}


function renderTasks() {
    const currentTaskList = document.getElementById('currentTasksList');
    const incomingTaskList = document.getElementById('incomingTasksList');

 
    currentTaskList.innerHTML = `
        <p>Current Task</p>
        <hr class="task-separator">
    `;
    incomingTaskList.innerHTML = `
        <p>Incoming Tasks</p>
        <button class="clear-button" onclick="showConfirmWindow()"><b>CLEAR TASK LIST</b></button>
        <hr class="task-separator">
    `;

 
    if (tasks.length === 0) {
        currentTaskList.innerHTML += `
            <div class="no-tasks-message">No current task available</div>
        `;
    } else {
        currentTask = tasks[0]; 

       
        const currentTaskHTML = `
            <div id="task-0" class="current-task-container">
                <div class="task-header">
                    <input type="checkbox" class="task-checkbox" ${currentTask.completed ? 'checked' : ''} onclick="toggleTaskCompletion()">
                    <span class="task-name">${currentTask.name}</span>
                    <div class="task-buttons">
                        <button class="edit-button" ${currentTask.completed ? 'disabled' : ''} onclick="editTask(0)">
                            <img src="assets/images/task-edit-icon.png" alt="Edit">
                        </button>
                        <button class="delete-button" onclick="confirmDeleteTask(0)">
                            <img src="assets/images/task-del-icon.png" alt="Delete">
                        </button>
                    </div>
                </div>
                <div class="pomodoro-count"><span>${currentTask.pomodoros} Pomodoros</span></div>
            </div>
        `;
        currentTaskList.innerHTML += currentTaskHTML;  
    }

  
    if (tasks.length > 1) {
        tasks.slice(1).forEach((task, index) => {
            const taskHTML = `
                <div id="task-${index + 1}" class="incoming-task-container">
                    <div class="task-header">
                        <span class="task-name">${task.name}</span>
                        <div class="task-buttons">
                            <button class="edit-button" ${task.completed ? 'disabled' : ''} onclick="editTask(${index + 1})">
                                <img src="assets/images/task-edit-icon.png" alt="Edit">
                            </button>
                            <button class="delete-button" onclick="confirmDeleteTask(${index + 1})">
                                <img src="assets/images/task-del-icon.png" alt="Delete">
                            </button>
                        </div>
                    </div>
                    <div class="pomodoro-count"><span>${task.pomodoros} Pomodoros</span></div>
                    <hr class="task-separator">
                </div>
            `;
            incomingTaskList.innerHTML += taskHTML;  
        });
    } else {
        incomingTaskList.innerHTML += `
            <div class="no-tasks-message">No incoming tasks</div>
        `;
    }
}

function toggleTaskCompletion() {
    if(isRunning == false){
        alert("Start the timer first to get the end mood")

        // Uncheck the checkbox
        const taskCheckbox = document.querySelector('.task-checkbox');
        taskCheckbox.checked = false;
        return;
    }

    currentTask = tasks[0];

   
    currentTask.completed = !currentTask.completed;

     
    const currentTaskElement = document.querySelector('#currentTasksList .current-task-container');

   
    const taskNameElement = currentTaskElement.querySelector('.task-name');
    const pomodoroCountElement = currentTaskElement.querySelector('.pomodoro-count');
    const deleteButtonImage = currentTaskElement.querySelector('.delete-button img');
    const editButtonImage = currentTaskElement.querySelector('.edit-button img');

   
    if (currentTask.completed) {
        
        taskNameElement.style.textDecoration = "line-through";  
        taskNameElement.style.color = "#737373";  

        pomodoroCountElement.style.textDecoration = "line-through";  
        pomodoroCountElement.style.color = "#737373";  
        deleteButtonImage.style.filter = "grayscale(100%)";
        editButtonImage.style.filter = "grayscale(100%)";

       
        requestAnimationFrame(() => {
            setTimeout(() => {
                
                alert(`Task "${currentTask.name}" completed`);
                mood_type = "end";
                console.log(mood_type);
                openMoodDetectionNotice()

                setTimeout(() => {
                  
                    currentTaskElement.style.transition = "opacity 0.5s ease-out";  
                    currentTaskElement.style.opacity = "0";  

                   
                    setTimeout(() => {
                        tasks.shift();  
                    }, 500);
                }, 100);
            }, 0);
        });
    } else {
         
        taskNameElement.style.textDecoration = "none"; 
        taskNameElement.style.color = "#000000";  
        currentTaskElement.style.opacity = "1";  

        renderTasks(); 
    }
}

function closeWindow(windowId) {
    document.getElementById(windowId).style.display = 'none';
}

function editTask(index) {
    // Prevent editing if another task is being edited
    if (currentlyEditingIndex !== null && currentlyEditingIndex !== index) {
        document.getElementById('confirmWindow3').style.display = 'block';  
        return;
    }

    const taskElement = document.getElementById(`task-${index}`);  
    const taskNameElement = taskElement.querySelector('.task-name');
    const oldName = taskNameElement.textContent;

    // Make the task name editable
    taskNameElement.innerHTML = `<input type="text" value="${oldName}" class="task-edit-input" />`;

    const inputField = taskNameElement.querySelector('input');
    inputField.focus();
    inputField.setSelectionRange(inputField.value.length, inputField.value.length);

    // Listen for Enter key press to save
    inputField.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            saveTask(index);
        }
    });

    // Change the buttons to save and cancel
    const taskButtons = taskElement.querySelector('.task-buttons');
    taskButtons.innerHTML = `
        <button class="save-task-button" onclick="saveTask(${index})">
            <img src="assets/images/save-task-icon.png" alt="Save">
        </button>
        <button class="cancel-edit-button" onclick="cancelEditTask(${index}, '${oldName}')">
            <img src="assets/images/cancel-edit-icon.png" alt="Cancel">
        </button>
    `;

    currentlyEditingIndex = index; 
}

//YES
function saveTask(index) {
    const task = tasks[index];
    const taskElement = document.getElementById(`task-${index}`);
    const taskNameElement = taskElement.querySelector('.task-name');
    const newName = taskNameElement.querySelector('input').value;

    task.name = newName;

    renderTasks();
 
    currentlyEditingIndex = null;
    console.log("Hello world!");
}

function cancelEditTask(index, oldName) {
    // canceling changes
    document.getElementById('confirmWindow3').style.display = 'block';

    // discard changes
    document.getElementById('confirmUnsavedChangesButton').onclick = function() {
        // revert to old task name
        tasks[index].name = oldName;
        
        closeWindow('confirmWindow3');
        
        // re-render the tasks list 
        renderTasks();
        
        // editing state
        currentlyEditingIndex = null;
    };

    //  return to editing
    document.getElementById('cancelUnsavedChangesButton').onclick = function() {
         
        closeWindow('confirmWindow3');
        
        currentlyEditingIndex = null;
      
        const taskElement = document.getElementById(`task-${index}`).closest('.task');
        const taskNameElement = taskElement.querySelector('.task-name');

        // focus  
        const inputField = taskNameElement.querySelector('input');
        inputField.focus();
        inputField.setSelectionRange(inputField.value.length, inputField.value.length);
    };
}
 
function handleClickOutsideEditing(event) {
    // Check if the click is inside the current task or incoming task container
    const isClickInsideTask = event.target.closest('.current-task-container') || event.target.closest('.incoming-task-container');
    const isClickInsideModal = event.target.closest('.modal');
    const isEditButtonClick = event.target.closest('.edit-button');
    const isClickInsideEditingInput = event.target.closest('.task-edit-input');
    
     
    const isFunctionalElement = event.target.closest('.add-task-button') || event.target.closest('.save-task-button') || event.target.closest('.cancel-task-button');

   
    if (currentlyEditingIndex !== null && !isClickInsideTask && !isClickInsideModal && !isEditButtonClick && !isClickInsideEditingInput && !isFunctionalElement) {
        // Find the task being edited
        const task = tasks[currentlyEditingIndex];
        const oldName = task.name;  

       
        document.getElementById('confirmWindow3').style.display = 'block';  

         
        document.getElementById('confirmUnsavedChangesButton').onclick = function() {
            // Revert to old task name
            task.name = oldName;
            closeWindow('confirmWindow3');  
            renderTasks();  
            currentlyEditingIndex = null;  
        };

        
        document.getElementById('cancelUnsavedChangesButton').onclick = function() {
            closeWindow('confirmWindow3');  
            
            const taskElement = document.getElementById(`task-${currentlyEditingIndex}`).closest('.task');
            const taskNameElement = taskElement.querySelector('.task-name');

             
            const inputField = taskNameElement.querySelector('input');
            inputField.focus();
            inputField.setSelectionRange(inputField.value.length, inputField.value.length);  
        };
    }
}

function confirmDeleteTask(index) {
    document.getElementById('confirmWindow').style.display = 'block'; 
    const confirmDeleteButton = document.getElementById('confirmDeleteButton');
    confirmDeleteButton.onclick = function() {
        deleteTask(index);
    };
}

function deleteTask(index) {
    //Delete task for database
    const formData = new FormData();
    formData.append('task_description', tasks[index].name);

    console.log(tasks[index].name)
    fetch('./assets/php/deleteTask.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.text())
    .then(result => console.log('Success:', result))
    .catch(error => console.error('Error:', error));


    tasks.splice(index, 1);
    currentTask = null; 
    renderTasks(); 
    document.getElementById('confirmWindow').style.display = 'none'; 
}

function showConfirmWindow() {
    if (tasks.length > 0) {
        document.getElementById('confirmWindow2').style.display = 'block';  
    } else {
        alert('There are no tasks to clear!');
    }
}

function confirmClearTaskList() {
    clearTaskList();
    closeWindow('confirmWindow2');
}

function clearTaskList() {
    tasks = [tasks[0]];  
    renderTasks();
}

//Start Button Script
function startScript(){
    if(currentTask == null){
        console.log("empty task");
    } else{
        console.log("Current Task: " ,currentTask );
        mood_type = "start";
        openMoodDetectionNotice();
    }

}



