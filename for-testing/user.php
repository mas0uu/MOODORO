<?php include('./assets/php/user_info.php'); ?>
<link rel="stylesheet" href="assets/styles/user-styles.css">
<div id="userWindow" class="window">

    <div class="user-window-content">
    <div class="user-window-header">
            <?php
                if ($name) {
                    echo "<h4>Hello, " .$name['first_name']. "</h4>";
                }
            ?>
        </div>

        

        <div class="user-button-container">
            <button id="userAccountBtn" class="account-button">
                <img src="assets/images/account-icon.png" alt="account-icon" class="account-icon"> ACCOUNT
            </button>

            <button id="historyBtn" class="history-button" onclick="showWindow('historyWindow')">
                <img src="assets/images/history-icon.png" alt="history-icon" class="history-icon"> HISTORY
            </button>

            <button id="logoutBtn" class="logout-button">
                <img src="assets/images/logout-icon.png" alt="logout-icon" class="logout-icon"> LOG OUT
            </button>
        </div>

   </div>

</div>

<div id="accountWindow" class="account-window">
        
    <div class="account-window-content">
        <span class="close" onclick="closeWindow('accountWindow')">
            <img src="assets/images/close.png" alt="Close" class="close-icon-2">
        </span>

        <div class="account-container">  
            <?php
                if ($name) {
                    echo "<h4>" .$name['first_name'] . "</h4>";
                }
            
                if ($usermail) {
                    echo "<p>" .$usermail['email']. "</p>" ;
                }
            ?>

            <div class="acc-button-container">
                <button id="passwordButton" onclick="showPasswordWindow()">CHANGE PASSWORD</button>
                <button id="delAccButton" onclick="showDeleteWindow()">DELETE ACCOUNT</button>
            </div>
        </div>
    </div>
</div>

<div id="passwordWindow" class="password-window">
    <div class="password-window-content">
        
    <form id="changePasswordForm" action="./assets/php/logout_delete.php" method="POST" class="password-form">
    <input type="hidden" name="action" value="changePass">
            <div class="input-group">
                <label class="password">Old Password</label>
                    <div class="input-icon-wrapper">
                    <input type="password" id="oldPassword" name="oldPassword" required>
                        <img src="assets/images/eye-icon-hidden.png" class="eye-icon" onclick="togglePasswordVisibility('oldPassword', this)">
                    </div>
            </div>
            
            <div class="input-group">
                <label class="password">New Password</label>
                    <div class="input-icon-wrapper">
                    <input type="password" id="newPassword" name="newPassword" required>
                        <img src="assets/images/eye-icon-hidden.png" class="eye-icon" onclick="togglePasswordVisibility('newPassword', this)">
                    </div>
            </div>

            <div class="input-group">
                <label class="password">Confirm Password</label>
                    <div class="input-icon-wrapper">
                    <input type="password" id="confirmPassword" name="confirmPassword" required>
                        <img src="assets/images/eye-icon-hidden.png" class="eye-icon" onclick="togglePasswordVisibility('confirmPassword', this)">
                    </div>
            </div>

            <div id="message"></div>
             
             <div class="button-group">  
                 <button id="saveButton" onclick="savePassword()">SAVE</button>
                 <button id="cancelButton" onclick="cancelPassword()">CANCEL</button>
             </div>
        </form>
    </div>
</div>

<div id="deleteWindow" class="delete-window">
    <div class="delete-window-content">
        
        <h4>Account Deletion Confirmation</h4>
        <h5>We're sorry to see you go! <br> Are you sure you want to delete your account? This action is permanent and cannot be undone.</h5>
        
        <form id="deleteForm" action="./assets/php/logout_delete.php" method="POST" style="display: none;">
            <input type="hidden" name="action" value="delete"> 
        </form>

        <div class="button-group">  
            <button id="deletionButton" onclick="confirmDeletion()">DELETE</button>
            <button id="userCancelButton" onclick="cancelDeletion()">CANCEL</button>
        </div>
    </div>
</div>

<div id="historyWindow" class="history-window">
    <div class="history-window-content">
        <table class="history-table">
            <thead>
                <tr>
                    <th>LogID</th>
                    <th>Activity Details</th>
                    <th>Timestamp</th>
                </tr>
            </thead>
            <tbody id="historyTableBody">
            </tbody>
        </table>

      
        <div class="pagination-controls">
            <button class="slider-button" id="prevBtn" style="display: none;">&#10094; Prev</button>
            <button class="slider-button" id="nextBtn" style="display: none;">Next &#10095;</button>
        </div>

        <!-- Go Back button -->
        <div class="history-actions">
            <button id="goBackButton" onclick="goBack()">CLOSE</button>
        </div>
    </div>
</div>


<div id="logoutWindow" class="logout-window">
    <div class="logout-window-content">
    <h4>You are about to log out. Continue?</h4>
        <form id="logoutForm" action="./assets/php/logout_delete.php" method="POST" style="display: none;">
            <input type="hidden" name="action" value="logout">
        </form>        
        <div class="button-group">  
            <button id= "userLogoutButton" onclick="confirmLogout()">LOG OUT</button>
            <button id= "userCancelButton" onclick="closeWindow('logoutWindow')">CANCEL</button>
        </div>
    </div>
</div>

<script src="assets/script/user-script.js"></script>

<script>
        document.getElementById('changePasswordForm').addEventListener('submit', async function (event) {
        event.preventDefault(); // Prevent default form submission
    
        const formData = new FormData(this);
    
        try {
            const response = await fetch('./assets/php/logout_delete.php', { 
                method: 'POST',
                body: formData,
            });
    
            const result = await response.json();
    
            const message = document.getElementById('message');
            message.style.fontFamily = 'poppins-semibold';
            message.style.fontSize = '12px';
            
            if (result.success) {
                message.textContent = result.message;
                message.style.color = 'green';
                document.getElementById("saveButton").style.display = "none";
                document.getElementById("cancelButton").style.display = "none";
                // Redirect after 2 seconds
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                message.textContent = result.error;
                message.style.color = 'red';
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An unexpected error occurred. Please try again.');
        }
    });
</script>