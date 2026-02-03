let chartsInitialized = {
  daily: false,
  weekly: false,
  monthly: false,
};


document.addEventListener("DOMContentLoaded", () => {
  const summaryTab = document.getElementById("summary-tab");
  const detailTab = document.getElementById("detail-tab");
  const summaryContent = document.getElementById("summary-content");
  const detailContent = document.getElementById("detail-content");
  const moodTabs = document.querySelectorAll(".mood-tab");
  
  summaryTab.classList.add("active");
  summaryContent.style.display = "block";
  detailContent.style.display = "none";
  

  summaryTab.addEventListener("click", () => {
    summaryTab.classList.add("active");
    detailTab.classList.remove("active");
    summaryContent.style.display = "block";
    detailContent.style.display = "none";
    renderChart("daily"); 
  });

  detailTab.addEventListener("click", () => {
    detailTab.classList.add("active");
    summaryTab.classList.remove("active");
    summaryContent.style.display = "none";
    detailContent.style.display = "block";
    renderChart("daily"); 
  });

  
  moodTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      moodTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      if (tab.id === "daily-tab") {
        renderChart("daily");
      } else if (tab.id === "weekly-tab") {
        renderChart("weekly");
      } else if (tab.id === "monthly-tab") {
        renderChart("monthly");
      }
    });
  });

  // Ensure the Daily chart is shown by default
  renderChart("daily");
});

$(document).ready(function () {
  $('#detail-form').on('submit', function (e) {
      e.preventDefault(); 

      const formData = $(this).serialize();

      $.ajax({
          url: './assets/php/data.php',
          type: 'POST',
          data: formData,
          success: function (response) {
              $('.detail-table tbody').html(response);
          },
          error: function (xhr, status, error) {
              console.error('An error occurred:', error);
              $('.detail-table tbody').html('<tr><td colspan="5" class="no-data">An error occurred. Please try again.</td></tr>');
          }
      });
  });
});

function renderChart(chartType) {
  updateFocusedHours();
  let dailyChart, weeklyChart, monthlyChart;
  const moodCharts = document.querySelectorAll(".mood-chart");
  const moodColors = ["#f9e846", "#b7e0ff", "#ff8c00", "#fff5cd", "#b1d8b7", "#e34b5f", "#7a82d3"];
  const moodLabels = ["Surprised", "Happy", "Sad", "Neutral", "Disgusted", "Angry", "Fearful"];
  moodCharts.forEach(chart => {
    chart.style.display = 'none';
  });

  const chartId = `${chartType}-chart`;
  document.getElementById(chartId).style.display = 'block';

  if (dailyChart && chartType !== "daily") {
    dailyChart.destroy();
    chartsInitialized.daily = false;
  }
  if (weeklyChart && chartType !== "weekly") {
    weeklyChart.destroy();
    chartsInitialized.weekly = false;
  }
  if (monthlyChart && chartType !== "monthly") {
    monthlyChart.destroy();
    chartsInitialized.monthly = false;
  }

  if (!chartsInitialized[chartType]) {
    chartsInitialized[chartType] = true;
    fetch('./assets/php/chart.php')
      .then(response => response.json())
      .then(data => {
        if (chartType === "daily") {
          const dailyData = data.daily || [];
          const dailyMoodCount = new Array(7).fill(0);
          dailyData.forEach(item => {
            const moods = [item.start_mood_id, item.end_mood_id];
            moods.forEach(moodId => {
              dailyMoodCount[moodId - 1]++;
            });
          });

          if (dailyData.length === 0) {
            document.getElementById(chartId).innerHTML = '<p style="font-family: Poppins; font-size: 15px; text-align: center;">No data found today</p>';
            return;
          }

          const dailyOptions = {
            chart: {
              type: 'pie',
              height: 400
            },
            series: dailyMoodCount,
            labels: moodLabels,
            colors: moodColors,
            title: {
              text: 'Daily Mood Summary',
              align: 'center',
              style: {
                fontFamily: 'Poppins',
                fontSize: '12px',
                color: 'grey',
                fontWeight: 'bold'
              }
            },
            legend: {
              position: 'top'
            }
          };
          dailyChart = new ApexCharts(document.querySelector("#daily-chart"), dailyOptions);
          dailyChart.render();
        } else if (chartType === "weekly") {
          const weeklyData = data.weekly || [];
          const weeklyMoodCounts = Array.from({ length: 7 }, () => Array(7).fill(0));
          const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

          weeklyData.forEach(item => {
            const date = new Date(item.start_mood_time);
            const localDate = new Date(date.toLocaleString());
            const dayOfWeek = (localDate.getDay() + 6) % 7;
            const moods = [item.start_mood_id, item.end_mood_id];
            moods.forEach(moodId => {
              weeklyMoodCounts[dayOfWeek][moodId - 1]++;
            });
          });

          if (weeklyData.length === 0) {
            document.getElementById(chartId).innerHTML = '<p style="font-family: Poppins; font-size: 15px; text-align: center;">No data found this week</p>';
            return;
          }

          const weeklyOptions = {
            chart: {
              type: 'bar',
              stacked: true,
              height: 400
            },
            series: moodLabels.map((label, index) => ({
              name: label,
              data: weeklyMoodCounts.map(day => day[index])
            })),
            xaxis: {
              categories: daysOfWeek
            },
            yaxis: {
              title: {
                text: 'Mood Count'
              }
            },
            title: {
              text: 'Weekly Mood Summary',
              align: 'center',
              style: {
                fontFamily: 'Poppins',
                fontSize: '12px',
                color: 'grey',
                fontWeight: 'bold'
              }
            },
            legend: {
              position: 'top',
              horizontalAlign: 'center'
            },
            colors: moodColors,
            plotOptions: {
              bar: {
                horizontal: false,
                columnWidth: '50%'
              }
            }
          };
          weeklyChart = new ApexCharts(document.querySelector("#weekly-chart"), weeklyOptions);
          weeklyChart.render();
        } else if (chartType === "monthly") {
          const monthlyData = data.monthly || [];
          const monthlyMoodData = Array.from({ length: 12 }, () => Array(7).fill(0));
          const monthsOfYear = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

          monthlyData.forEach(item => {
            const month = new Date(item.start_mood_time).getMonth();
            const moods = [item.start_mood_id, item.end_mood_id];
            moods.forEach(moodId => {
              monthlyMoodData[month][moodId - 1]++;
            });
          });

          if (monthlyData.length === 0) {
            document.getElementById(chartId).innerHTML = '<p style="font-family: Poppins; font-size: 15px; text-align: center;">No data found this month</p>';
            return;
          }

          const monthlyOptions = {
            chart: {
              type: 'area',
              height: 400
            },
            series: moodLabels.map((label, index) => ({
              name: label,
              data: monthlyMoodData.map(month => month[index])
            })),
            xaxis: {
              categories: monthsOfYear
            },
            yaxis: {
              title: {
                text: 'Mood Count'
              }
            },
            title: {
              text: 'Monthly Mood Summary',
              align: 'center',
              style: {
                fontFamily: 'Poppins',
                fontSize: '12px',
                color: 'grey',
                fontWeight: 'bold'
              }
            },
            legend: {
              position: 'top',
              horizontalAlign: 'center'
            },
            colors: moodColors
          };
          monthlyChart = new ApexCharts(document.querySelector("#monthly-chart"), monthlyOptions);
          monthlyChart.render();
        }
      })
      .catch(error => {
        console.error('Error fetching mood data:', error);
        const chartId = `${chartType}-chart`;
        document.getElementById(chartId).innerHTML = '<p style="font-family: Poppins; font-size: 15px; text-align: center;">No data found</p>';
      });
  }
}

function refreshMoodReport(){
  const moodTabs = document.querySelectorAll(".mood-tab");
  // Ensure only "daily-tab" has the active class
  moodTabs.forEach(tab => {
      if (tab.id === "daily-tab") {
          tab.classList.add("active"); // Add the active class to "daily-tab"
      } else {
          tab.classList.remove("active"); // Remove the active class from others
      }});

      chartsInitialized.daily = false;
      chartsInitialized.monthly = false;
      chartsInitialized.weekly = false;
      renderChart("daily");  
}


fetch('./assets/php/days_streak.php')
  .then((response) => response.json())
  .then((data) => {
    if (data.error) {
      console.error(data.error);
    } else {
      document.querySelector("#summary-content .progress-cards .progress-card:nth-child(2) .progress-info p:first-child").textContent = data.days_accessed;
      document.querySelector("#summary-content .progress-cards .progress-card:nth-child(3) .progress-info p:first-child").textContent = data.day_streak;
    }
  })
  .catch((err) => console.error('Error fetching audit logs:', err));


  function updateFocusedHours() {
    fetch('./assets/php/hours_focused.php') // Replace with the PHP script path
        .then(response => response.json())
        .then(data => {
            if (data.total_hours !== undefined) {
                // Update the displayed hours focused
                document.querySelector('.progress-info p').textContent = data.total_hours;
            } else {
                console.error('Error:', data.error);
            }
        })
        .catch(error => console.error('Error:', error));
}