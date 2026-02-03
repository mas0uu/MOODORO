document.addEventListener("DOMContentLoaded", () => {
  const summaryTab = document.getElementById("summary-tab");
  const detailTab = document.getElementById("detail-tab");
  const summaryContent = document.getElementById("summary-content");
  const detailContent = document.getElementById("detail-content");
  const moodTabs = document.querySelectorAll(".mood-tab");
  const moodCharts = document.querySelectorAll(".mood-chart");

  let currentChart = null;

  // Check if charts have been initialized
  let chartsInitialized = {
    daily: false,
    weekly: false,
    monthly: false,
  };

  // Switch between Summary and Detail tabs
  summaryTab.addEventListener("click", () => {
    summaryTab.classList.add("active");
    detailTab.classList.remove("active");
    summaryContent.style.display = "block";
    detailContent.style.display = "none";
  });

  detailTab.addEventListener("click", () => {
    detailTab.classList.add("active");
    summaryTab.classList.remove("active");
    summaryContent.style.display = "none";
    detailContent.style.display = "block";
  });

  // Default to showing the "Summary" tab initially
  summaryTab.classList.add("active");
  summaryContent.style.display = "block";
  detailContent.style.display = "none";

  // Mood Colors and Labels
  const moodColors = ["#f9e846", "#b7e0ff", "#ff8c00", "#fff5cd", "#b1d8b7", "#e34b5f", "#7a82d3"];
  const moodLabels = ["Surprised", "Happy", "Sad", "Neutral", "Disgusted", "Angry", "Fearful"];
  

  // Utility function to render a chart and ensure the previous chart is destroyed
  function renderChart(chartType) {
    // Hide all charts
    moodCharts.forEach(chart => chart.style.display = 'none');
    // Show the corresponding chart
    const chartId = `${chartType}-chart`; 
    document.getElementById(chartId).style.display = 'block';
  
    // Render charts only if not initialized
    if (!chartsInitialized[chartType]) {
      chartsInitialized[chartType] = true;
      fetch('chart.php')
        .then(response => response.json())
        .then(data => {
          let chartOptions;
          if (chartType === "daily") {
            const dailyData = data.daily || [];
            const dailyMoodCount = new Array(7).fill(0);
            dailyData.forEach(item => {
              dailyMoodCount[item.start_mood_id - 1]++;
              dailyMoodCount[item.end_mood_id - 1]++;
            });
  
            chartOptions = {
              chart: {
                type: 'pie',
                height: 350,
              },
              title: {
                text: "Daily Mood Summary",
                align: 'center',
                style: {
                  fontSize: '12px',
                  fontFamily: 'Poppins',
                },
              },
              series: dailyMoodCount,
              labels: moodLabels,
              colors: moodColors,
              legend: {
                position: 'top',
              },
            };
          } else if (chartType === "weekly") {
            const weeklyData = data.weekly || [];
            const weeklyMoodCounts = Array.from({ length: 7 }, () => Array(7).fill(0));
            const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  
            weeklyData.forEach(item => {
              const dayOfWeek = new Date(item.start_mood_time).getDay();
              const startMoodId = item.start_mood_id - 1;
              const endMoodId = item.end_mood_id - 1;
  
              if (dayOfWeek !== 0) {
                weeklyMoodCounts[dayOfWeek - 1][startMoodId]++;
                weeklyMoodCounts[dayOfWeek - 1][endMoodId]++;
              }
            });
  
            chartOptions = {
              chart: {
                type: 'bar',
                height: 350,
                stacked: true,
              },
              title: {
                text: "Weekly Mood Summary",
                align: 'center',
                style: {
                  fontSize: '12px',
                  fontFamily: 'Poppins',
                },
              },
              series: moodLabels.map((label, index) => {
                return {
                  name: label,
                  data: weeklyMoodCounts.map(day => day[index]),
                };
              }),
              xaxis: {
                categories: daysOfWeek,
              },
              yaxis: {
                title: {
                  text: 'Mood Count',
                },
              },
              legend: {
                position: 'top',
                horizontalAlign: 'center',
              },
              colors: moodColors,
              plotOptions: {
                bar: {
                  horizontal: false,
                  columnWidth: '50%',
                },
              },
            };
          } else if (chartType === "monthly") {
            const monthlyData = data.monthly || [];
            const monthlyMoodData = Array.from({ length: 12 }, () => Array(7).fill(0));
            const monthsOfYear = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
            monthlyData.forEach(item => {
              const month = new Date(item.start_mood_time).getMonth();
              const startMoodId = item.start_mood_id - 1;
              const endMoodId = item.end_mood_id - 1;
  
              monthlyMoodData[month][startMoodId]++;
              monthlyMoodData[month][endMoodId]++;
            });
  
            chartOptions = {
              chart: {
                type: 'area',
                height: 350,
              },
              title: {
                text: "Monthly Mood Summary",
                align: 'center',
                style: {
                  fontSize: '12px',
                  fontFamily: 'Poppins',
                },
              },
              series: moodLabels.map((label, index) => {
                return {
                  name: label,
                  data: monthlyMoodData.map(month => month[index]),
                };
              }),
              xaxis: {
                categories: monthsOfYear,
              },
              yaxis: {
                title: {
                  text: 'Mood Count',
                },
              },
              legend: {
                position: 'top',
                horizontalAlign: 'center',
              },
              colors: moodColors,
            };
          }
          new ApexCharts(document.querySelector(`#${chartId}`), chartOptions).render();
        })
        .catch(error => {
          console.error('Error fetching mood data:', error);
        });
    }
  }
  

  // Switch between Mood tabs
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

  // Initial render of daily chart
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