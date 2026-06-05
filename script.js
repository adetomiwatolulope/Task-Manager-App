/* ============================================================
   Tommy Task Manager — Application Logic
   ============================================================ */

(function () {
  'use strict';

  // ---- State ----
  let tasks = [];
  let nextId = 1;

  // ---- DOM References ----
  const taskForm = document.getElementById('task-form');
  const taskInput = document.getElementById('task-input');
  const taskList = document.getElementById('task-list');
  const emptyState = document.getElementById('empty-state');
  const kpiTotalValue = document.getElementById('kpi-total-value');
  const kpiCompletedValue = document.getElementById('kpi-completed-value');
  const kpiPendingValue = document.getElementById('kpi-pending-value');
  const themeToggle = document.getElementById('theme-toggle');

  // ---- Night Mode ----
  function applyTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }

  function getPreferredTheme() {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  // ---- Initialise ----
  function init() {
    applyTheme(getPreferredTheme());
    themeToggle.addEventListener('click', function () {
      applyTheme(!document.body.classList.contains('dark-mode'));
    });
    taskForm.addEventListener('submit', handleAddTask);
    updateKPIs();
    updateEmptyState();
  }

  // ---- Add Task ----
  function handleAddTask(event) {
    event.preventDefault();

    const text = taskInput.value.trim();
    if (!text) return;

    const task = {
      id: nextId++,
      text: text,
      completed: false,
    };

    tasks.push(task);
    taskInput.value = '';
    taskInput.focus();

    renderTask(task);
    updateKPIs();
    updateEmptyState();
  }

  // ---- Render a Single Task ----
  function renderTask(task) {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;

    li.innerHTML = `
      <label class="task-checkbox">
        <input type="checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark task as ${task.completed ? 'incomplete' : 'complete'}" />
        <span class="checkmark">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </span>
      </label>
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button class="btn-delete" aria-label="Delete task" title="Delete task">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
          <path d="M10 11v6"/><path d="M14 11v6"/>
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
        </svg>
      </button>
    `;

    // Toggle completion
    const checkbox = li.querySelector('input[type="checkbox"]');
    checkbox.addEventListener('change', function () {
      toggleTask(task.id);
    });

    // Delete task
    const deleteBtn = li.querySelector('.btn-delete');
    deleteBtn.addEventListener('click', function () {
      deleteTask(task.id, li);
    });

    taskList.prepend(li);
  }

  // ---- Toggle Task Completion ----
  function toggleTask(id) {
    const task = tasks.find(function (t) { return t.id === id; });
    if (!task) return;

    task.completed = !task.completed;

    const li = taskList.querySelector('[data-id="' + id + '"]');
    if (li) {
      li.classList.toggle('completed', task.completed);
      const checkbox = li.querySelector('input[type="checkbox"]');
      checkbox.setAttribute('aria-label', 'Mark task as ' + (task.completed ? 'incomplete' : 'complete'));
    }

    updateKPIs();
  }

  // ---- Delete Task ----
  function deleteTask(id, liElement) {
    tasks = tasks.filter(function (t) { return t.id !== id; });

    // Animate out
    liElement.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    liElement.style.opacity = '0';
    liElement.style.transform = 'translateX(20px)';

    setTimeout(function () {
      liElement.remove();
      updateEmptyState();
    }, 200);

    updateKPIs();
  }

  // ---- Update KPI Values ----
  function updateKPIs() {
    const total = tasks.length;
    const completed = tasks.filter(function (t) { return t.completed; }).length;
    const pending = total - completed;

    animateValue(kpiTotalValue, total);
    animateValue(kpiCompletedValue, completed);
    animateValue(kpiPendingValue, pending);
  }

  // ---- Animate KPI Number with Bump ----
  function animateValue(element, newValue) {
    const currentValue = parseInt(element.textContent, 10);
    if (currentValue === newValue) return;

    element.textContent = newValue;
    element.classList.add('bump');

    setTimeout(function () {
      element.classList.remove('bump');
    }, 150);
  }

  // ---- Update Empty State Visibility ----
  function updateEmptyState() {
    if (tasks.length === 0) {
      emptyState.classList.remove('hidden');
    } else {
      emptyState.classList.add('hidden');
    }
  }

  // ---- Utility: Escape HTML ----
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  // ---- Boot ----
  init();
})();
