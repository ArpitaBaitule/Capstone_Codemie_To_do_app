const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-title");
const taskList = document.querySelector("#task-list");
const taskCount = document.querySelector("#task-count");
const emptyState = document.querySelector("#empty-state");
const formMessage = document.querySelector("#form-message");
const filterButtons = document.querySelectorAll(".filter-button");

let currentFilter = "all";

document.querySelector("#today-label").textContent =
  new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date());

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Something went wrong. Please try again.");
  }

  return response.status === 204 ? null : response.json();
}

async function loadTasks() {
  try {
    const tasks = await apiRequest(`/api/tasks?status=${currentFilter}`);
    renderTasks(tasks);
    formMessage.textContent = "";
  } catch (error) {
    formMessage.textContent = error.message;
  }
}

function renderTasks(tasks) {
  taskList.replaceChildren();
  taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;
  emptyState.hidden = tasks.length !== 0;

  for (const task of tasks) {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.title} as ${task.completed ? "pending" : "completed"}`);
    checkbox.addEventListener("change", () => updateTask(task.id, checkbox.checked));

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${task.title}`);
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    item.append(checkbox, title, deleteButton);
    taskList.append(item);
  }
}

taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) {
    formMessage.textContent = "Please enter a task title.";
    return;
  }

  try {
    await apiRequest("/api/tasks", {
      method: "POST",
      body: JSON.stringify({ title })
    });
    taskInput.value = "";
    currentFilter = "all";
    setActiveFilter();
    await loadTasks();
    taskInput.focus();
  } catch (error) {
    formMessage.textContent = error.message;
  }
});

async function updateTask(id, completed) {
  try {
    await apiRequest(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ completed })
    });
    await loadTasks();
  } catch (error) {
    formMessage.textContent = error.message;
  }
}

async function deleteTask(id) {
  try {
    await apiRequest(`/api/tasks/${id}`, { method: "DELETE" });
    await loadTasks();
  } catch (error) {
    formMessage.textContent = error.message;
  }
}

function setActiveFilter() {
  filterButtons.forEach((button) => {
    const active = button.dataset.filter === currentFilter;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    currentFilter = button.dataset.filter;
    setActiveFilter();
    await loadTasks();
  });
});

setActiveFilter();
loadTasks();
