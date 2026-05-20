const tasks = [
  {
    id: crypto.randomUUID(),
    title: "Przygotować widok listy",
    description: "Ułożyć podstawową strukturę strony i miejsce na zadania.",
    status: "todo",
    priority: "high",
    dueDate: "2026-05-24",
  },
  {
    id: crypto.randomUUID(),
    title: "Uzupełnić README",
    description: "Dodać opis projektu, technologie oraz instrukcje uruchomienia.",
    status: "done",
    priority: "medium",
    dueDate: "",
  },
];

const labels = {
  status: {
    todo: "Niewykonane",
    done: "Wykonane",
  },
  priority: {
    high: "Wysoki priorytet",
    medium: "Średni priorytet",
    low: "Niski priorytet",
  },
};

const taskForm = document.querySelector("#taskForm");
const taskList = document.querySelector("#taskList");
const taskCounter = document.querySelector("#taskCounter");
const emptyState = document.querySelector("#emptyState");
const message = document.querySelector("#message");
const statusFilter = document.querySelector("#statusFilter");
const priorityFilter = document.querySelector("#priorityFilter");
const themeToggle = document.querySelector("#themeToggle");

let messageTimer;

function getFilteredTasks() {
  return tasks.filter((task) => {
    const statusMatches = statusFilter.value === "all" || task.status === statusFilter.value;
    const priorityMatches = priorityFilter.value === "all" || task.priority === priorityFilter.value;
    return statusMatches && priorityMatches;
  });
}

function showMessage(text, type = "success") {
  clearTimeout(messageTimer);
  message.textContent = text;
  message.className = `message is-visible ${type}`;
  messageTimer = setTimeout(() => {
    message.className = "message";
    message.textContent = "";
  }, 3200);
}

function formatDate(dateValue) {
  if (!dateValue) {
    return "Brak terminu";
  }

  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${dateValue}T00:00:00`));
}

function createTaskCard(task) {
  const card = document.createElement("article");
  card.className = `task-card priority-${task.priority}`;

  card.innerHTML = `
    <div class="task-topline">
      <div>
        <h3 class="task-title"></h3>
        <p class="task-description"></p>
      </div>
      <div class="badges" aria-label="Szczegoly zadania">
        <span class="badge">${labels.status[task.status]}</span>
        <span class="badge">${labels.priority[task.priority]}</span>
        <span class="badge">${formatDate(task.dueDate)}</span>
      </div>
    </div>
    <div class="task-actions">
      <button class="task-action toggle" type="button"></button>
      <button class="task-action delete" type="button">Usuń</button>
    </div>
  `;

  card.querySelector(".task-title").textContent = task.title;
  card.querySelector(".task-description").textContent = task.description;

  const toggleButton = card.querySelector(".toggle");
  toggleButton.textContent = task.status === "done" ? "Oznacz jako niewykonane" : "Oznacz jako wykonane";
  toggleButton.addEventListener("click", () => toggleTaskStatus(task.id));

  card.querySelector(".delete").addEventListener("click", () => deleteTask(task.id));

  return card;
}

function renderTasks() {
  const visibleTasks = getFilteredTasks();
  taskList.replaceChildren(...visibleTasks.map(createTaskCard));

  taskCounter.textContent = `${visibleTasks.length} z ${tasks.length} zadań`;
  emptyState.classList.toggle("is-visible", visibleTasks.length === 0);
}

function addTask(event) {
  event.preventDefault();

  const formData = new FormData(taskForm);
  const title = formData.get("title").trim();
  const description = formData.get("description").trim();

  if (!title || !description) {
    showMessage("Uzupełnij tytuł i opis zadania.", "error");
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID(),
    title,
    description,
    status: formData.get("status"),
    priority: formData.get("priority"),
    dueDate: formData.get("dueDate"),
  });

  taskForm.reset();
  document.querySelector("#taskPriority").value = "medium";
  showMessage("Zadanie zostało dodane.");
  renderTasks();
}

function deleteTask(taskId) {
  const taskIndex = tasks.findIndex((task) => task.id === taskId);

  if (taskIndex === -1) {
    showMessage("Nie udało się usunąć zadania.", "error");
    return;
  }

  tasks.splice(taskIndex, 1);
  showMessage("Zadanie zostało usunięte.");
  renderTasks();
}

function toggleTaskStatus(taskId) {
  const task = tasks.find((item) => item.id === taskId);

  if (!task) {
    showMessage("Nie udało się zmienić statusu zadania.", "error");
    return;
  }

  task.status = task.status === "done" ? "todo" : "done";
  showMessage("Status zadania został zmieniony.");
  renderTasks();
}

function toggleTheme() {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "Tryb jasny" : "Tryb ciemny";
}

taskForm.addEventListener("submit", addTask);
statusFilter.addEventListener("change", renderTasks);
priorityFilter.addEventListener("change", renderTasks);
themeToggle.addEventListener("click", toggleTheme);

renderTasks();
