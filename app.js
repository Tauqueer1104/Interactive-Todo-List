// Keep all task data in one array.
let tasks = load();
let currentFilter = "all";

const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");
const count = document.getElementById("count");
const summary = document.getElementById("summary");
const completedCount = document.getElementById("completedCount");
const activeCount = document.getElementById("activeCount");
const totalCount = document.getElementById("totalCount");
const progressValue = document.getElementById("progressValue");
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const progressRing = document.getElementById("progressRing");
const empty = document.getElementById("empty");
const clearButton = document.getElementById("clear");

// Load saved tasks safely. Invalid or corrupted data will not break the app.
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem("tasks"));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

// Convert the task array to text before saving it.
function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function render() {
  list.innerHTML = "";

  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  visibleTasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item${task.done ? " done" : ""}`;
    item.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as ${task.done ? "active" : "complete"}`);
    checkbox.dataset.action = "toggle";

    const label = document.createElement("span");
    label.className = "task-text";
    label.textContent = task.text; // Safe: user input is never inserted with innerHTML.

    const status = document.createElement("span");
    status.className = "task-status";
    status.textContent = task.done ? "Completed" : "Active";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);
    deleteButton.dataset.action = "delete";

    item.append(checkbox, label, status, deleteButton);
    list.append(item);
  });

  const completed = tasks.filter((task) => task.done).length;
  const remaining = tasks.length - completed;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  count.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} remaining`;
  summary.textContent = `${tasks.length} total ${tasks.length === 1 ? "task" : "tasks"}`;
  completedCount.textContent = completed;
  activeCount.textContent = remaining;
  totalCount.textContent = tasks.length;
  progressValue.textContent = `${progress}%`;
  progressText.textContent = `${completed} of ${tasks.length} tasks`;
  progressBar.style.width = `${progress}%`;
  progressRing.style.setProperty("--progress", `${progress}%`);
  empty.hidden = visibleTasks.length !== 0;
  list.hidden = visibleTasks.length === 0;
  clearButton.disabled = !tasks.some((task) => task.done);
  clearButton.style.opacity = clearButton.disabled ? "0.45" : "1";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  tasks.push({ id: Date.now() + Math.random(), text, done: false });
  input.value = "";
  save();
  render();
  input.focus();
});

// One delegated click/change handler manages all task controls.
list.addEventListener("change", (event) => {
  if (event.target.dataset.action !== "toggle") return;
  const item = event.target.closest("li");
  const id = Number(item.dataset.id);
  tasks = tasks.map((task) => task.id === id ? { ...task, done: event.target.checked } : task);
  save();
  render();
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action='delete']");
  if (!button) return;
  const id = Number(button.closest("li").dataset.id);
  tasks = tasks.filter((task) => task.id !== id);
  save();
  render();
});

// All / Active / Done filters.
document.querySelector(".filters").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  currentFilter = button.dataset.filter;
  document.querySelectorAll(".filter").forEach((filter) => {
    filter.classList.toggle("active", filter === button);
  });
  render();
});

// Remove every completed task.
clearButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  save();
  render();
});

// Display saved tasks immediately when the page opens.
render();
