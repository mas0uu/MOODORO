<?php
session_start();
$localhost = 'localhost';
$dbname = 'moodoro';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$localhost;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    } catch (PDOException $e) {
      die("Connection failed. Please try again later.");
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user_start_date = $_POST['start_date']; 
    $user_end_date = $_POST['end_date'];  
    $start_date = $user_start_date . ':00'; 
    $end_date = $user_end_date . ':59';

    $user_id = $_SESSION['user_id'] ?? null;
    $moodMap = [
        1 => 'Surprised',
        2 => 'Happy',
        3 => 'Sad',
        4 => 'Neutral',
        5 => 'Disgust',
        6 => 'Angry',
        7 => 'Fearful'
    ];

    $sql = "SELECT start_mood_time, end_mood_time, start_mood_id, end_mood_id, task_description  FROM  task WHERE start_mood_time >= :start_date AND end_mood_time <= :end_date AND user_id = :user_id;";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':start_date' => $start_date,
        ':end_date' => $end_date,
        ':user_id' => $user_id,
    ]);

  
        $detail = $stmt->fetchAll(PDO::FETCH_ASSOC);

        if (!empty($detail)) {
            foreach ($detail as $task) {
              $start_mood = $moodMap[$task['start_mood_id']];
              $end_mood = $moodMap[$task['end_mood_id']] ;
              echo "<tr>
                      <td>" . htmlspecialchars($task['task_description']) . "</td>
                      <td>" . htmlspecialchars($start_mood) . "</td>
                      <td>" . htmlspecialchars($end_mood) . "</td>
                      <td>" . htmlspecialchars($task['start_mood_time']) . "</td>
                      <td>" . htmlspecialchars($task['end_mood_time']) . "</td>
                    </tr>";
            }
        } else {
            echo '<td colspan="5" class="no-data">No task found within the given time range.</td>';
        }
}
?>

