document.addEventListener("DOMContentLoaded", () => {
  const summaryTab = document.getElementById("summary-tab");
  const detailTab = document.getElementById("detail-tab");
  const summaryContent = document.getElementById("summary-content");
  const detailContent = document.getElementById("detail-content");
  const moodTabs = document.querySelectorAll(".mood-tab");
  const moodChart = document.getElementById("mood-chart");

  let currentChart = null; // Store the current ApexCharts instance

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
  const moodColors = ["#fff5cd", "#b7e0ff", "#e78f81", "#cccccc", "#b1d8b7", "#bec4ed", "#f8b3b6"];
  const moodLabels = ["Neutral", "Sad", "Happy", "Angry", "Disgusted", "Fearful", "Surprised"];

  // Utility function to render a chart and ensure the previous chart is destroyed
  function renderChart(renderFunction, data = []) {
    if (currentChart) {
      currentChart.destroy(); // Destroy the previous chart instance
    }
    const options = renderFunction(data); // Get chart options with dynamic data
    currentChart = new ApexCharts(moodChart, options);
    currentChart.render();
  }

  // Initial Daily Chart Rendering (with placeholder for data)
  renderChart(renderDailyChart);

  // Switch between Mood tabs
  moodTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      moodTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      if (tab.id === "daily-tab") {
        renderChart(renderDailyChart);
      } else if (tab.id === "weekly-tab") {
        renderChart(renderWeeklyChart);
      } else if (tab.id === "monthly-tab") {
        renderChart(renderMonthlyChart);
      }
    });
  });

  // Render the daily chart (Pie Chart) - Now dynamic
  function renderDailyChart(data = []) {
    return {
      chart: {
        type: "pie",
        height: 350,
      },
      // Placeholder for daily mood data
      series: data.length > 0 ? data : Array(moodLabels.length).fill(0), // Empty array if no data
      labels: moodLabels,
      colors: moodColors,
      title: {
        text: "Daily Mood Summary",
        align: "center",
        style: {
          fontFamily: "Poppins-regular", // Font for summary text
          fontSize: "18px",
          color: "#737373",
        },
      },
      legend: {
        position: "bottom",
        labels: {
          colors: "#737373", // Legend text color
          style: {
            fontFamily: "Poppins-light", // Font for legend
            fontSize: "14px",
          },
        },
      },
    };
  }

  // Render the weekly chart (Bar Chart) - Now dynamic
  function renderWeeklyChart(data = []) {
    return {
      chart: {
        type: "bar",
        height: 350,
        toolbar: {
          show: false, // Disable the toolbar
        },
      },
      // Placeholder for weekly mood data
      series: data.length > 0 ? data : moodLabels.map((label, index) => ({
        name: label, // Use the label from moodLabels
        data: Array(7).fill(0), // 7 days of placeholder data
      })),
      xaxis: {
        categories: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        labels: {
          style: {
            fontFamily: "Poppins-light", // Font for x-axis labels
            fontSize: "12px",
            color: "#737373",
          },
        },
      },
      colors: moodColors,
      title: {
        text: "Weekly Mood Summary",
        align: "center",
        style: {
          fontFamily: "Poppins-regular", // Font for summary text
          fontSize: "18px",
          color: "#737373",
        },
      },
      legend: {
        position: "bottom",
        labels: {
          colors: "#737373", // Legend text color
          style: {
            fontFamily: "Poppins-light", // Font for legend
            fontSize: "14px",
          },
        },
      },
    };
  }

  // Render the monthly chart (Area Chart) - Now dynamic
  function renderMonthlyChart(data = []) {
    return {
      chart: {
        type: "area",
        height: 350,
        toolbar: {
          show: false, // Disable the toolbar
        },
      },
      // Placeholder for monthly mood data
      series: data.length > 0 ? data : moodLabels.map((label, index) => ({
        name: label, // Use the label from moodLabels
        data: Array(12).fill(0), // 12 months of placeholder data
      })),
      xaxis: {
        categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"],
        labels: {
          style: {
            fontFamily: "Poppins-light", // Font for x-axis labels
            fontSize: "12px",
            color: "#737373",
          },
        },
      },
      colors: moodColors,
      title: {
        text: "Monthly Mood Summary",
        align: "center",
        style: {
          fontFamily: "Poppins-regular", // Font for summary text
          fontSize: "18px",
          color: "#737373",
        },
      },
      legend: {
        position: "bottom",
        labels: {
          colors: "#737373", // Legend text color
          style: {
            fontFamily: "Poppins-light", // Font for legend
            fontSize: "14px",
          },
        },
      },
    };
  }
});
