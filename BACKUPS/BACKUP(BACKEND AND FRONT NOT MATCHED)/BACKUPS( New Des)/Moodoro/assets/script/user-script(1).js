        // open acc window
    document.getElementById("userAccountBtn").onclick = function() {
        document.getElementById("accountWindow").style.display = "block";
        document.getElementById("userWindow").style.display = "none"; // Close User window
    };

    // open delete window
    document.getElementById("delAccButton").onclick = function() {
        document.getElementById("deleteWindow").style.display = "block";
        document.getElementById("accountWindow").style.display = "none"; // Close Acc window
    };

    // cancel delete window
    document.getElementById("userCancelButton").onclick = function() {
        document.getElementById("accountWindow").style.display = "block";
        document.getElementById("deleteWindow").style.display = "none"; // Close Delete window
    };

    // open password window
    document.getElementById("passwordButton").onclick = function() {
        document.getElementById("passwordWindow").style.display = "block";
        document.getElementById("accountWindow").style.display = "none"; // Close Acc window
    };

    // cancel password window
    document.getElementById("cancelButton").onclick = function() {
        document.getElementById("accountWindow").style.display = "block";
        document.getElementById("passwordWindow").style.display = "none"; // Close Pass window
        document.getElementById('oldPassword').value = '';
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmPassword').value = '';
        message.textContent = '';
        message.style.color = '';
    };

    //password visibility
    function togglePasswordVisibility(inputId, iconElement) {
        const passwordInput = document.getElementById(inputId);

        if (passwordInput.type === "password") {
            passwordInput.type = "text"; // Show the password
            iconElement.src = "assets/images/eye-icon.png"; // Change to visible eye icon
        } else {
            passwordInput.type = "password"; // Hide the password
            iconElement.src = "assets/images/eye-icon-hidden.png"; // Change to hidden eye icon
        }
    }

    // open history window
    document.getElementById("historyBtn").onclick = function() {
        document.getElementById("historyWindow").style.display = "block";
        document.getElementById("userWindow").style.display = "none"; // Close User window
    };

    // Go Back action
    function goBack() {
        document.getElementById("historyWindow").style.display = "none"; // Hide the history window
        document.getElementById("userWindow").style.display = "flex"; // Show the user window
    }


    // open logout
    document.getElementById("logoutBtn").onclick = function() {
        document.getElementById("logoutWindow").style.display = "block";
        document.getElementById("userWindow").style.display = "none"; 
    };


//*******************For testing lang ng activity history*************//
let currentPage = 1;
const logsPerPage = 10; // Number of logs to show per page
let totalPages = 0;
let logsData = []; // Array to store fetched logs

document.getElementById("historyBtn").onclick = function () {
    document.getElementById("historyWindow").style.display = "block";
    document.getElementById("userWindow").style.display = "none";

    // Fetch the logs
    fetch("auditlogs.php")
        .then((response) => response.json())
        .then((data) => {
            logsData = data; // Store fetched logs in global variable
            totalPages = Math.ceil(logsData.length / logsPerPage); // Calculate total pages

            // Show the first page
            showPage(currentPage);

            // Show/hide navigation buttons
            toggleNavigationButtons();
        })
        .catch((error) => console.error("Error fetching data:", error));
};

// Function to show logs for the current page
function showPage(page) {
    const tableBody = document.getElementById("historyTableBody");
    tableBody.innerHTML = ""; // Clear previous rows

    // Calculate start and end indexes for the current page
    const start = (page - 1) * logsPerPage;
    const end = Math.min(start + logsPerPage, logsData.length);

    // Add rows for the current page
    for (let i = start; i < end; i++) {
        const log = logsData[i];
        const row = document.createElement("tr");

        const logIdCell = document.createElement("td");
        logIdCell.textContent = log.log_id;

        const detailsCell = document.createElement("td");
        detailsCell.textContent = log.activity_details;

        const timestampCell = document.createElement("td");
        timestampCell.textContent = log.timestamp;

        row.appendChild(logIdCell);
        row.appendChild(detailsCell);
        row.appendChild(timestampCell);

        tableBody.appendChild(row);
    }
}

// Function to toggle navigation buttons
function toggleNavigationButtons() {
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");

    prevBtn.style.display = currentPage === 1 ? "none" : "inline-block";
    nextBtn.style.display = currentPage === totalPages ? "none" : "inline-block";
}

// Navigate to the previous page
document.getElementById("prevBtn").onclick = function () {
    if (currentPage > 1) {
        currentPage--;
        showPage(currentPage);
        toggleNavigationButtons();
    }
};

// Navigate to the next page
document.getElementById("nextBtn").onclick = function () {
    if (currentPage < totalPages) {
        currentPage++;
        showPage(currentPage);
        toggleNavigationButtons();
    }
};

// Go Back action
function goBack() {
    document.getElementById("historyWindow").style.display = "none";
    document.getElementById("userWindow").style.display = "flex";
}
    
    
    function confirmLogout() {
        document.getElementById("logoutForm").submit(); 
    }

    function confirmDeletion() {
        document.getElementById("deleteForm").submit(); 
    }


