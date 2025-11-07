// ===== Config/refs =====
const API_BASE = 'http://localhost:3000';
const tasksListEl = document.getElementById('tasksList');
const errorBanner = document.getElementById('errorBanner');
const errorMsg    = document.getElementById('errorMsg');
const retryBtn    = document.getElementById('retryBtn');
const toastRoot   = document.getElementById('toastRoot');

// ===== UI helpers =====
function toast(message, type = 'success', ms = 3000) {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  toastRoot.appendChild(el);
  setTimeout(() => el.remove(), ms);
}
function showErrorBanner(msg) { if (msg) errorMsg.textContent = msg; errorBanner.style.display = 'flex'; }
function hideErrorBanner() { errorBanner.style.display = 'none'; }

// ===== API wrapper =====
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  if (!res.ok) {
    let detail = '';
    try { const j = await res.json(); detail = j?.error ? ` (${j.error})` : ''; } catch {}
    throw new Error(`HTTP ${res.status}${detail}`);
  }
  try { return await res.json(); } catch { return null; }
}
const API = {
  list:   () => apiFetch('/api/tasks'),
  create: (title) => apiFetch('/api/tasks', { method: 'POST', body: JSON.stringify({ title }) }),
  update: (id, completed) => apiFetch(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify({ completed }) }),
  remove: (id) => apiFetch(`/api/tasks/${id}`, { method: 'DELETE' })
};

// ===== Render =====
function renderTasks(tasks) {
  tasksListEl.innerHTML = '';
  if (!tasks || !tasks.length) {
    tasksListEl.innerHTML = '<li style="opacity:.7">Nenhuma tarefa</li>';
    return;
  }

  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' completed' : ''}`;
    li.style.display = 'flex';
    li.style.alignItems = 'center';
    li.style.gap = '8px';
    li.style.margin = '6px 0';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!task.completed;
    cb.addEventListener('change', async () => {
      const prev = cb.checked;
      try {
        await API.update(task.id, cb.checked);
        li.classList.toggle('completed', cb.checked);
        toast('Tarefa atualizada');
      } catch {
        cb.checked = !prev; // desfaz em caso de erro
        toast('Erro ao atualizar tarefa', 'error');
      }
    });

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.title;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Excluir';
    delBtn.style.cssText = 'background:#ef4444;color:#fff;border:none;padding:6px 10px;border-radius:8px;cursor:pointer;';
    delBtn.addEventListener('click', async () => {
      try {
        await API.remove(task.id);
        li.remove();
        toast('Tarefa removida');
      } catch {
        toast('Erro ao remover tarefa', 'error');
      }
    });

    actions.appendChild(delBtn);
    li.append(cb, span, actions);
    tasksListEl.appendChild(li);
  });
}

// ===== Fluxos =====
async function loadTasks() {
  try {
    hideErrorBanner();
    tasksListEl.innerHTML = '<li style="opacity:.7">Carregando…</li>';
    const tasks = await API.list();
    renderTasks(tasks || []);
  } catch (e) {
    tasksListEl.innerHTML = '';
    showErrorBanner('Erro ao carregar tarefas. Verifique se o backend (porta 3000) está rodando.');
    toast('Falha ao carregar tarefas', 'error', 2200);
  }
}

async function addTask() {
  const input = document.getElementById('taskInput');
  const title = (input.value || '').trim();
  if (!title) { toast('Digite um título', 'error'); return; }
  try {
    await API.create(title);
    input.value = '';
    toast('Tarefa criada');
    await loadTasks();
  } catch {
    toast('Erro ao criar tarefa', 'error');
  }
}

// manter global por causa do onclick do HTML
window.addTask = addTask;

// retry do banner
retryBtn?.addEventListener('click', loadTasks);

// inicialização
document.addEventListener('DOMContentLoaded', loadTasks);
