const API_URL = 'http://localhost:3000/api';

function showMessage(text, type = 'error') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${text}</span>
        <button type="button" class="close-toast" onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(toast);

    const timeout = 3000;
    setTimeout(() => {
        if (toast.parentElement === container) {
            toast.remove();
        }
    }, timeout);
}

let allTasks = [];

document.addEventListener('DOMContentLoaded', () => {
    loadTasks();

    const prioritySelect = document.getElementById('prioritySelect');
    function updateSelectColor() {
        prioritySelect.classList.remove('select-urgente', 'select-normal', 'select-baixa');
        if (prioritySelect.value === 'urgente') {
            prioritySelect.classList.add('select-urgente');
        } else if (prioritySelect.value === 'normal') {
            prioritySelect.classList.add('select-normal');
        } else if (prioritySelect.value === 'baixa') {
            prioritySelect.classList.add('select-baixa');
        }
    }
    prioritySelect.addEventListener('change', updateSelectColor);
    updateSelectColor();

    const hideCompletedCheckbox = document.getElementById('hideCompletedCheckbox');
    hideCompletedCheckbox.addEventListener('change', () => {
        displayTasks(allTasks);
    });
});

document.getElementById('taskInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        addTask();
    }
});

async function loadTasks() {
    try {
        const response = await fetch(`${API_URL}/tasks`);
        const tasks = await response.json();
        allTasks = tasks;
        displayTasks(tasks);
    } catch (error) {
        showMessage('Erro ao carregar tarefas', 'error');
    }
}

async function addTask() {
    const taskInput = document.getElementById('taskInput');
    const prioritySelect = document.getElementById('prioritySelect');
    const title = taskInput.value.trim();
    const priority = prioritySelect.value;

    if (!title) {
        showMessage('Digite uma tarefa!', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, priority })
        });

        if (response.ok) {
            showMessage('Tarefa adicionada com sucesso!', 'success');
            taskInput.value = '';
            prioritySelect.value = 'normal';
            const newTask = await response.json();
            allTasks.push(newTask);
            displayTasks(allTasks);
        } else {
            showMessage('Erro ao adicionar tarefa', 'error');
        }
    } catch (error) {
        showMessage('Erro ao adicionar tarefa', 'error');
    }
}

function appendTaskToDOM(task) {
    const tasksList = document.getElementById('tasksList');
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''} ${task.priority || 'normal'}`;
    li.setAttribute('data-id', task.id);

    li.innerHTML = `
        <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${task.id}, ${task.completed})">
        <span class="task-text">${task.title}</span>
        <div class="task-actions">
            <button type="button" class="btn-edit btn-small" onclick="startEditTask(${task.id}, '${task.title.replace(/'/g, "\\'")}')">Editar</button>
            <button type="button" class="btn-danger btn-small" onclick="deleteTask(${task.id})">Excluir</button>
        </div>
    `;
    tasksList.appendChild(li);
}

async function toggleTask(id, completed) {
    try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ completed: !completed })
        });

        if (response.ok) {
            showMessage('Tarefa atualizada!', 'success');
            allTasks = allTasks.map(task =>
                task.id === id ? { ...task, completed: !completed } : task
            );
            displayTasks(allTasks);
        } else {
            showMessage('Erro ao atualizar tarefa', 'error');
        }
    } catch (error) {
        showMessage('Erro ao atualizar tarefa', 'error');
    }
}

async function deleteTask(id) {
    try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showMessage('Tarefa excluída!', 'success');
            allTasks = allTasks.filter(task => task.id !== id);
            displayTasks(allTasks);
        } else {
            showMessage('Erro ao excluir tarefa', 'error');
        }
    } catch (error) {
        showMessage('Erro ao excluir tarefa', 'error');
    }
}

async function editTask(id, currentTitle) {
    return;
}

function startEditTask(id, currentTitle) {
    const li = document.querySelector(`li[data-id="${id}"]`);
    li.classList.add('editing');
    const span = li.querySelector('.task-text');
    const actions = li.querySelector('.task-actions');

    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentTitle;
    input.className = 'edit-input';

    const saveBtn = document.createElement('button');
    saveBtn.textContent = 'Salvar';
    saveBtn.className = 'btn-save btn-small';
    saveBtn.onclick = async () => {
        await saveEditTask(id, input.value.trim());
    };

    span.replaceWith(input);
    actions.style.display = 'none';
    input.after(saveBtn);

    input.focus();

    input.addEventListener('keydown', async function (e) {
        if (e.key === 'Enter') {
            await saveEditTask(id, input.value.trim());
        }
        if (e.key === 'Escape') {
            cancelEditTask(id, currentTitle);
        }
    });
}

async function saveEditTask(id, newTitle) {
    if (!newTitle) {
        showMessage('O título da tarefa não pode ser vazio!', 'error');
        return;
    }

    const li = document.querySelector(`li[data-id="${id}"]`);
    if (li) li.classList.remove('editing');

    try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: newTitle })
        });
        if (response.ok) {
            showMessage('Tarefa editada com sucesso!', 'success');
            allTasks = allTasks.map(task =>
                task.id === id ? { ...task, title: newTitle } : task
            );
            displayTasks(allTasks);
        } else {
            showMessage('Erro ao editar tarefa', 'error');
        }
    } catch {
        showMessage('Erro ao editar tarefa', 'error');
    }
}

function cancelEditTask(id, originalTitle) {
    const li = document.querySelector(`li[data-id="${id}"]`);
    if (li)
        displayTasks(allTasks);
}

function renderTasks(tasks) {
    const tasksList = document.getElementById('tasksList');
    tasksList.innerHTML = '';

    const sortedTasks = tasks.slice().sort((a, b) => a.completed - b.completed);

    sortedTasks.forEach(task => {
        tasksList.appendChild(taskItem);
    });
}

function displayTasks(tasks) {
    const tasksList = document.getElementById('tasksList');
    const hideCompleted = document.getElementById('hideCompletedCheckbox')?.checked;

    let filteredTasks = tasks;
    if (hideCompleted) {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    filteredTasks = filteredTasks.slice().sort((a, b) => a.completed - b.completed);

    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `<li class="empty-task">Nenhuma tarefa cadastrada.</li>`;
        return;
    }

    tasksList.innerHTML = filteredTasks.map(task => `
        <li class="task-item ${task.completed ? 'completed' : ''} ${task.priority || 'normal'}" data-id="${task.id}">
            <input type="checkbox" 
                ${task.completed ? 'checked' : ''} 
                onchange="toggleTask(${task.id}, ${task.completed})">
            <span class="task-text">${task.title}</span>
            <div class="task-actions">
                <button type="button" class="btn-edit btn-small" onclick="startEditTask(${task.id}, '${task.title.replace(/'/g, "\\'")}')">
                    Editar
                </button>
                <button type="button" class="btn-danger btn-small" onclick="deleteTask(${task.id})">
                    Excluir
                </button>
            </div>
        </li>
    `).join('');
}