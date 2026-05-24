const storageKey = "codealpha-fitness-activities";
const goals = {
  steps: 10000,
  minutes: 60,
  calories: 500
};

const sampleActivities = [
  {
    id: crypto.randomUUID(),
    date: getDateOffset(-2),
    type: "Walking",
    steps: 5200,
    minutes: 38,
    calories: 190
  },
  {
    id: crypto.randomUUID(),
    date: getDateOffset(-1),
    type: "Strength Training",
    steps: 1600,
    minutes: 45,
    calories: 260
  },
  {
    id: crypto.randomUUID(),
    date: getDateOffset(0),
    type: "Running",
    steps: 6800,
    minutes: 42,
    calories: 410
  }
];

let activities = loadActivities();

const fitnessForm = document.querySelector("#fitnessForm");
const activityDate = document.querySelector("#activityDate");
const exerciseType = document.querySelector("#exerciseType");
const stepsInput = document.querySelector("#stepsInput");
const minutesInput = document.querySelector("#minutesInput");
const caloriesInput = document.querySelector("#caloriesInput");
const todaySteps = document.querySelector("#todaySteps");
const todayMinutes = document.querySelector("#todayMinutes");
const todayCalories = document.querySelector("#todayCalories");
const stepsBar = document.querySelector("#stepsBar");
const minutesBar = document.querySelector("#minutesBar");
const caloriesBar = document.querySelector("#caloriesBar");
const weeklyChart = document.querySelector("#weeklyChart");
const weeklySteps = document.querySelector("#weeklySteps");
const weeklyMinutes = document.querySelector("#weeklyMinutes");
const weeklyCalories = document.querySelector("#weeklyCalories");
const activityList = document.querySelector("#activityList");
const emptyState = document.querySelector("#emptyState");
const resetBtn = document.querySelector("#resetBtn");

activityDate.value = getDateOffset(0);

function getDateOffset(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function loadActivities() {
  const saved = localStorage.getItem(storageKey);

  if (!saved) {
    return [...sampleActivities];
  }

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...sampleActivities];
  } catch {
    return [...sampleActivities];
  }
}

function saveActivities() {
  localStorage.setItem(storageKey, JSON.stringify(activities));
}

function getTotals(items) {
  return items.reduce(
    (totals, item) => ({
      steps: totals.steps + Number(item.steps),
      minutes: totals.minutes + Number(item.minutes),
      calories: totals.calories + Number(item.calories)
    }),
    { steps: 0, minutes: 0, calories: 0 }
  );
}

function setProgress(element, value, goal) {
  element.style.width = `${Math.min((value / goal) * 100, 100)}%`;
}

function getLastSevenDays() {
  return Array.from({ length: 7 }, (_, index) => getDateOffset(index - 6));
}

function renderDashboard() {
  const today = getDateOffset(0);
  const todayTotals = getTotals(activities.filter((item) => item.date === today));

  todaySteps.textContent = todayTotals.steps.toLocaleString();
  todayMinutes.textContent = `${todayTotals.minutes} min`;
  todayCalories.textContent = todayTotals.calories.toLocaleString();

  setProgress(stepsBar, todayTotals.steps, goals.steps);
  setProgress(minutesBar, todayTotals.minutes, goals.minutes);
  setProgress(caloriesBar, todayTotals.calories, goals.calories);
}

function renderWeeklyChart() {
  const days = getLastSevenDays();
  const dayTotals = days.map((date) => {
    const totals = getTotals(activities.filter((item) => item.date === date));
    return { date, ...totals };
  });
  const weekTotals = getTotals(dayTotals);
  const maxCalories = Math.max(...dayTotals.map((day) => day.calories), 1);

  weeklyChart.innerHTML = "";

  dayTotals.forEach((day) => {
    const wrap = document.createElement("div");
    wrap.className = "bar-wrap";
    const height = Math.max((day.calories / maxCalories) * 150, 8);
    const label = new Date(`${day.date}T00:00:00`).toLocaleDateString("en", {
      weekday: "short"
    });

    wrap.innerHTML = `
      <div class="bar" style="height: ${height}px" title="${day.calories} calories"></div>
      <span class="bar-label">${label}</span>
    `;
    weeklyChart.appendChild(wrap);
  });

  weeklySteps.textContent = `${weekTotals.steps.toLocaleString()} steps`;
  weeklyMinutes.textContent = `${weekTotals.minutes} min`;
  weeklyCalories.textContent = `${weekTotals.calories.toLocaleString()} cal`;
}

function renderActivities() {
  activityList.innerHTML = "";
  emptyState.hidden = activities.length !== 0;

  [...activities]
    .sort((a, b) => b.date.localeCompare(a.date))
    .forEach((activity) => {
      const item = document.createElement("article");
      item.className = "activity-item";
      item.innerHTML = `
        <div>
          <h3>${activity.type} • ${activity.date}</h3>
          <p>${Number(activity.steps).toLocaleString()} steps • ${activity.minutes} min • ${Number(activity.calories).toLocaleString()} calories</p>
        </div>
        <button class="delete-btn" type="button" data-id="${activity.id}">Delete</button>
      `;
      activityList.appendChild(item);
    });
}

function render() {
  renderDashboard();
  renderWeeklyChart();
  renderActivities();
}

fitnessForm.addEventListener("submit", (event) => {
  event.preventDefault();

  activities.push({
    id: crypto.randomUUID(),
    date: activityDate.value,
    type: exerciseType.value,
    steps: Number(stepsInput.value),
    minutes: Number(minutesInput.value),
    calories: Number(caloriesInput.value)
  });

  saveActivities();
  fitnessForm.reset();
  activityDate.value = getDateOffset(0);
  stepsInput.value = 0;
  minutesInput.value = 30;
  caloriesInput.value = 150;
  render();
});

activityList.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  activities = activities.filter((activity) => activity.id !== button.dataset.id);
  saveActivities();
  render();
});

resetBtn.addEventListener("click", () => {
  activities = sampleActivities.map((activity) => ({
    ...activity,
    id: crypto.randomUUID()
  }));
  saveActivities();
  render();
});

render();
