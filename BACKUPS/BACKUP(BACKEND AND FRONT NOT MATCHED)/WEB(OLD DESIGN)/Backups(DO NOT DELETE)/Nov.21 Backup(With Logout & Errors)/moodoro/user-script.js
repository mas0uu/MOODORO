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
    };

    //password visibility
    function togglePasswordVisibility(inputId, iconElement) {
        const passwordInput = document.getElementById(inputId);

        if (passwordInput.type === "password") {
            passwordInput.type = "text"; // Show the password
            iconElement.src = "images/eye-icon.png"; // Change to visible eye icon
        } else {
            passwordInput.type = "password"; // Hide the password
            iconElement.src = "images/eye-icon-hidden.png"; // Change to hidden eye icon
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
    const testActivities = [
        { type: "Work", details: "Completed project milestone", timestamp: "2024-11-18 10:30 AM" },
        { type: "Break", details: "Took a 15-minute coffee break", timestamp: "2024-11-18 11:00 AM" },
        { type: "Study", details: "Studied CSS grid layoutsStudied CSS grid layoutsStudied CSS grid layouts", timestamp: "2024-11-18 12:15 PM" },
    ];

    // Function to Populate the Table
    function populateHistoryTable() {
        const tableBody = document.getElementById("historyTableBody");
        testActivities.forEach(activity => {
            const row = document.createElement("tr");
            
            // Add columns (type, details, timestamp)
            row.innerHTML = `
                <td>${activity.type}</td>
                <td>${activity.details}</td>
                <td>${activity.timestamp}</td>
            `;
            tableBody.appendChild(row); // Append row to the table body
        });
    }

    // Run this when the window loads or a button is clicked
    document.addEventListener("DOMContentLoaded", populateHistoryTable);

    // You can also trigger it manually:
    function addTestActivity() {
        const tableBody = document.getElementById("historyTableBody");
        const newActivity = { 
            type: "Meeting", 
            details: "Team sync-up meeting", 
            timestamp: new Date().toLocaleString() 
        };
        testActivities.push(newActivity);

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${newActivity.type}</td>
            <td>${newActivity.details}</td>
            <td>${newActivity.timestamp}</td>
        `;
        tableBody.appendChild(row); // Append the new row
    }

    function confirmLogout() {
        document.getElementById("logoutForm").submit(); // Submit the hidden form for logout
    }

    function confirmDeletion() {
        document.getElementById("deleteForm").submit(); // Submit the hidden form for account deletion
    }


