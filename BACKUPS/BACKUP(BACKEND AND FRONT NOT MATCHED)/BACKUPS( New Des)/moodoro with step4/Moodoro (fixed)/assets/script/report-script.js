document.addEventListener("DOMContentLoaded", () => {
  const summaryTab = document.getElementById("summary-tab");
  const detailTab = document.getElementById("detail-tab");
  const summaryContent = document.getElementById("summary-content");
  const detailContent = document.getElementById("detail-content");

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

  const moodTabs = document.querySelectorAll(".mood-tab");
  const moodChart = document.getElementById("mood-chart");

  moodTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      moodTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      if (tab.id === "daily-tab") {
        moodChart.innerHTML = "<p>Daily mood chart dito</p>";
      } else if (tab.id === "weekly-tab") {
        moodChart.innerHTML = "<p>Weekly mood chart dito</p>";
      } else if (tab.id === "monthly-tab") {
        moodChart.innerHTML = "<p>Monthly mood chart dito</p>";
      }
    });
  });
});
