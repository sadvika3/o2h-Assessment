const API_URL = "http://localhost:5000/tasks";

const taskList = document.getElementById("task-list");
const taskForm = document.getElementById("task-form");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const statusInput = document.getElementById("status");
const taskCount = document.getElementById("task-count");

async function loadTasks() {
  try {
    const res = await fetch(API_URL);
    const tasks = await res.json();
    taskList.innerHTML = tasks.length ? tasks.map(renderTask).join("") : "<div class=\"empty\">No tasks available yet.</div>";
    taskCount.textContent = `${tasks.length} task${tasks.length === 1 ? "" : "s"}`;
  } catch (error) {
    taskList.innerHTML = "<div class=\"error\">Unable to load tasks. Make sure the backend is running.</div>";
  }
}

function renderTask(task) {
  return `
    <article class="task" data-id="${task._id}">
      <div class="task-info">
        <div>
          <h3>${escapeHtml(task.title)}</h3>
          <p>${escapeHtml(task.description)}</p>
        </div>
        <span class="status ${task.status.replace(/\s+/g, "-").toLowerCase()}">${escapeHtml(task.status)}</span>
      </div>
      <div class="task-actions">
        <button class="secondary-button" data-action="edit">Edit</button>
        <button class="danger-button" data-action="delete">Delete</button>
      </div>
    </article>
  `;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function createTask(task) {
  await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task)
  });
  await loadTasks();
}

async function updateTask(id, task) {
  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task)
  });
  await loadTasks();
}

async function deleteTask(id) {
  await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  await loadTasks();
}

taskForm.addEventListener("submit", async event => {
  event.preventDefault();
  const task = {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    status: statusInput.value
  };

  if (!task.title || !task.description) {
    alert("Please enter both title and description.");
    return;
  }

  await createTask(task);
  taskForm.reset();
});

taskList.addEventListener("click", async event => {
  const button = event.target.closest("button");
  if (!button) return;

  const action = button.dataset.action;
  const taskEl = button.closest(".task");
  if (!taskEl) return;
  const taskId = taskEl.dataset.id;

  if (action === "delete") {
    if (confirm("Delete this task?")) {
      await deleteTask(taskId);
    }
    return;
  }

  if (action === "edit") {
    const title = prompt("New title:", taskEl.querySelector("h3").textContent);
    const description = prompt("New description:", taskEl.querySelector("p").textContent);
    const status = prompt("New status (Pending, In Progress, Completed):", taskEl.querySelector(".status").textContent);
    if (!title || !description || !status) return;
    await updateTask(taskId, { title, description, status });
  }
});

loadTasks();
