const API_BASE = 'http://localhost:3000';
const tasksListEl = document.getElementById('tasksList');
const errorBanner = document.getElementById('errorBanner');
const errorMsg = document.getElementById('errorMsg');
const retryBtn = document.getElementById('retryBtn');
const toastRoot = document.getElementById('toastRoot');
const addBtn = document.getElementById('addBtn');
const taskInput = document.getElementById('taskInput');
const searchInput = document.getElementById('searchInput');
const hideDoneEl = document.getElementById('hideDone');
const counterEl = document.getElementById('counter');

// refs modal
const confirmOverlay = document.getElementById('confirmOverlay');
const confirmMsg = document.getElementById('confirmMessage');
const confirmOk = document.getElementById('confirmOk');
const confirmCancel = document.getElementById('confirmCancel');

let allTasks = [];

// toast
function toast(message, type = 'success', ms = 3000) {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  toastRoot.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

// modal de confirmação
function showConfirm(message = 'Tem certeza?') {
  return new Promise((resolve) => {
    confirmMsg.textContent = message;
    confirmOverlay.style.display = 'grid';

    const onCancel = () => cleanup(false);
    const onOk = () => cleanup(true);
    const onEsc = (e) => { if (e.key === 'Escape') cleanup(false); };
    const onBackdrop = (e) => { if (e.target === confirmOverlay) cleanup(false); };

    confirmCancel.addEventListener('click', onCancel);
    confirmOk.addEventListener('click', onOk);
    document.addEventListener('keydown', onEsc);
    confirmOverlay.addEventListener('click', onBackdrop);

    function cleanup(result) {
      confirmOverlay.style.display = 'none';
      confirmCancel.removeEventListener('click', onCancel);
      confirmOk.removeEventListener('click', onOk);
      document.removeEventListener('keydown', onEsc);
      confirmOverlay.removeEventListener('click', onBackdrop);
      resolve(result);
    }
  });
}

function showErrorBanner(msg) {
  if (msg) errorMsg.textContent = msg;
  errorBanner.style.display = 'flex';
}
function hideErrorBanner() { errorBanner.style.display = 'none'; }

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    let detail = '';
    try { const j = await res.json(); detail = j?.error ? ` (${j.error})` : ''; } catch {}
    throw new Error(`HTTP ${res.status}${detail}`);
  }
  return await res.json();
}

const API = {
  list: () => apiFetch('/api/tasks'),
  create: (title) => apiFetch('/api/tasks', { method: 'POST', body: JSON.stringify({ title }) }),
  update: (id, completed) => apiFetch(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify({ completed }) }),
  remove: (id) => apiFetch(`/api/tasks/${id}`, { method: 'DELETE' }),
};

function updateCounter(view) {
  const total = allTasks.length;
  const pend = allTasks.filter((t) => !t.completed).length;
  counterEl.textContent = `${pend} pendentes de ${total}`;
}

function renderTasks(view) {
  tasksListEl.innerHTML = '';
  if (view.length === 0) {
    tasksListEl.innerHTML = '<li>Nenhuma tarefa encontrada.</li>';
    updateCounter(view);
    return;
  }

  view.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' completed' : ''}`;

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!task.completed;
    cb.addEventListener('change', async () => {
      try {
        await API.update(task.id, cb.checked);
        li.classList.toggle('completed', cb.checked);
        const idx = allTasks.findIndex((t) => t.id === task.id);
        if (idx !== -1) allTasks[idx].completed = cb.checked;
        applyFilters();
        toast('Tarefa atualizada');
      } catch {
        cb.checked = !cb.checked;
        toast('Erro ao atualizar tarefa', 'error');
      }
    });

    const span = document.createElement('span');
    span.textContent = task.title;

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Excluir';
    delBtn.addEventListener('click', async () => {
      const ok = await showConfirm(`Excluir "${task.title}"?`);
      if (!ok) return;

      try {
        await API.remove(task.id);
        allTasks = allTasks.filter((t) => t.id !== task.id);
        applyFilters();
        toast('Tarefa removida');
      } catch {
        toast('Erro ao remover tarefa', 'error');
      }
    });

    li.append(cb, span, delBtn);
    tasksListEl.appendChild(li);
  });
  updateCounter(view);
}

function computeView() {
  const q = (searchInput.value || '').toLowerCase();
  const hideDone = hideDoneEl.checked;
  let view = [...allTasks];
  if (q) view = view.filter((t) => t.title.toLowerCase().includes(q));
  if (hideDone) view = view.filter((t) => !t.completed);
  return view;
}

function applyFilters() { renderTasks(computeView()); }

async function loadTasks() {
  try {
    hideErrorBanner();
    const tasks = await API.list();
    allTasks = tasks || [];
    applyFilters();
  } catch {
    showErrorBanner('Erro ao carregar tarefas. Verifique o backend.');
    toast('Falha ao carregar tarefas', 'error');
  }
}

async function addTask() {
  const title = (taskInput.value || '').trim();
  if (!title) {
    toast('Digite uma tarefa', 'error');
    return;
  }

  try {
    await API.create(title);
    taskInput.value = '';
    toast('Tarefa criada');
    await loadTasks();
  } catch {
    toast('Erro ao criar tarefa', 'error');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  addBtn.addEventListener('click', addTask);
  taskInput.addEventListener('keydown', (e) => e.key === 'Enter' && addTask());
  searchInput.addEventListener('input', applyFilters);
  hideDoneEl.addEventListener('change', applyFilters);
  retryBtn.addEventListener('click', loadTasks);
});
