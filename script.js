let orders = generateOrderHistory();
let hourlyChart, topItemsChart;

const THEME_COLORS = {
  dark: { text: "#b8a896", grid: "#3a2a1f", line: "#d98a4b", fill: "rgba(217,138,75,0.15)", bar: "#e8b07a" },
  light: { text: "#8a7a68", grid: "#e8ddd0", line: "#b8703a", fill: "rgba(184,112,58,0.12)", bar: "#c9824a" },
};

function getTheme() {
  return document.documentElement.getAttribute("data-theme") || "dark";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.getElementById("themeToggle").textContent = theme === "light" ? "☀️" : "🌙";
  localStorage.setItem("cafe-dashboard-theme", theme);
  if (hourlyChart && topItemsChart) {
    hourlyChart.destroy();
    topItemsChart.destroy();
    hourlyChart = null;
    topItemsChart = null;
    renderCharts();
  }
}

function initTheme() {
  const saved = localStorage.getItem("cafe-dashboard-theme") || "dark";
  applyTheme(saved);
  document.getElementById("themeToggle").addEventListener("click", () => {
    applyTheme(getTheme() === "light" ? "dark" : "light");
  });
}

function fmtKr(n) {
  return Math.round(n).toLocaleString("sv-SE") + " kr";
}

function computeStats() {
  const revenue = orders.reduce((sum, o) => sum + o.price, 0);
  const count = orders.length;
  const avg = count ? revenue / count : 0;

  const itemCounts = {};
  for (const o of orders) itemCounts[o.item] = (itemCounts[o.item] || 0) + 1;
  const topItem = Object.entries(itemCounts).sort((a, b) => b[1] - a[1])[0];

  return { revenue, count, avg, topItem: topItem ? topItem[0] : "—", itemCounts };
}

function computeHourlyRevenue() {
  const buckets = {};
  for (const o of orders) {
    const h = o.time.getHours();
    buckets[h] = (buckets[h] || 0) + o.price;
  }
  const hours = Object.keys(buckets).map(Number).sort((a, b) => a - b);
  return {
    labels: hours.map((h) => `${h}:00`),
    values: hours.map((h) => buckets[h]),
  };
}

function renderStats() {
  const s = computeStats();
  document.getElementById("todayRevenue").textContent = fmtKr(s.revenue);
  document.getElementById("orderCount").textContent = s.count;
  document.getElementById("avgOrder").textContent = fmtKr(s.avg);
  document.getElementById("topItem").textContent = s.topItem;
}

function renderTicker() {
  const list = document.getElementById("orderTicker");
  const recent = orders.slice(-8).reverse();
  list.innerHTML = recent
    .map(
      (o) => `<li>
        <span class="time">${o.time.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" })}</span>
        <span class="item">${o.item}</span>
        <span class="price">${fmtKr(o.price)}</span>
      </li>`
    )
    .join("");
}

function renderCharts() {
  const hourly = computeHourlyRevenue();
  const s = computeStats();
  const topItems = Object.entries(s.itemCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const ctxHourly = document.getElementById("hourlyChart");
  const ctxTop = document.getElementById("topItemsChart");

  const colors = THEME_COLORS[getTheme()];
  const chartTextColor = colors.text;
  const gridColor = colors.grid;

  if (!hourlyChart) {
    hourlyChart = new Chart(ctxHourly, {
      type: "line",
      data: {
        labels: hourly.labels,
        datasets: [{
          label: "Revenue (kr)",
          data: hourly.values,
          borderColor: colors.line,
          backgroundColor: colors.fill,
          fill: true,
          tension: 0.35,
          pointRadius: 3,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: chartTextColor }, grid: { color: gridColor } },
          y: { ticks: { color: chartTextColor }, grid: { color: gridColor } },
        },
      },
    });
  } else {
    hourlyChart.data.labels = hourly.labels;
    hourlyChart.data.datasets[0].data = hourly.values;
    hourlyChart.update();
  }

  if (!topItemsChart) {
    topItemsChart = new Chart(ctxTop, {
      type: "bar",
      data: {
        labels: topItems.map((t) => t[0]),
        datasets: [{
          label: "Orders",
          data: topItems.map((t) => t[1]),
          backgroundColor: colors.bar,
          borderRadius: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: "y",
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: chartTextColor }, grid: { color: gridColor } },
          y: { ticks: { color: chartTextColor }, grid: { display: false } },
        },
      },
    });
  } else {
    topItemsChart.data.labels = topItems.map((t) => t[0]);
    topItemsChart.data.datasets[0].data = topItems.map((t) => t[1]);
    topItemsChart.update();
  }
}

function renderAll() {
  renderStats();
  renderTicker();
  renderCharts();
}

function tickClock() {
  document.getElementById("clock").textContent = new Date().toLocaleTimeString("sv-SE");
}

function simulateLiveOrder() {
  orders.push(generateLiveOrder());
  renderAll();
}

initTheme();
tickClock();
renderAll();
setInterval(tickClock, 1000);
setInterval(simulateLiveOrder, 6000);
