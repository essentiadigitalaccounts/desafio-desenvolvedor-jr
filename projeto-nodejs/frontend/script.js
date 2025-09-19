const API_URL = 'http://localhost:3000/api';

function showMessage(text, type) {
    if (!text) return;
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const span = document.createElement('span');
    span.textContent = text;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'close-toast';
    closeBtn.textContent = '×';
    closeBtn.onclick = () => toast.remove();

    toast.appendChild(span);
    toast.appendChild(closeBtn);
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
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

document.getElementById('taskInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
        e.preventDefault();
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

    let sucesso = false;

    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, priority })
        });

        if (response.ok) {
            const newTask = await response.json();
            allTasks.push(newTask);
            displayTasks(allTasks);
            taskInput.value = '';
            sucesso = true;
        }
    } catch (error) {
        showMessage('Erro ao adicionar tarefa', 'error');
    } finally {
        if (sucesso) {
            showMessage('Tarefa adicionada com sucesso!', 'success');
        }
    }
}

async function toggleTask(id, completed) {
    let sucesso = false;

    try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed: !completed })
        });

        if (response.ok) {
            allTasks = allTasks.map(task =>
                task.id === id ? { ...task, completed: !completed } : task
            );
            displayTasks(allTasks);
            sucesso = true;
        }
    } catch (error) {
        showMessage('Erro ao atualizar tarefa', 'error');
    } finally {
        if (sucesso) {
            showMessage('Tarefa atualizada!', 'success');
        }
    }
}

async function deleteTask(id) {
    let sucesso = false;

    try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            allTasks = allTasks.filter(task => task.id !== id);
            displayTasks(allTasks);
            sucesso = true;
        }
    } catch (error) {
        showMessage('Erro ao excluir tarefa', 'error');
    } finally {
        if (sucesso) {
            showMessage('Tarefa excluída!', 'success');
        }
    }
}

function startEditTask(id, currentTitle) {
    const li = document.querySelector(`li[data-id="${id}"]`);
    if (!li) return;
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
        } else if (e.key === 'Escape') {
            cancelEditTask(id, currentTitle);
        }
    });
}

async function saveEditTask(id, newTitle) {
    if (!newTitle) {
        showMessage('O título não pode ser vazio!', 'error');
        return;
    }

    let sucesso = false;

    try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: newTitle })
        });

        if (response.ok) {
            allTasks = allTasks.map(task =>
                task.id === id ? { ...task, title: newTitle } : task
            );
            displayTasks(allTasks);
            sucesso = true;
        }
    } catch (error) {
        showMessage('Erro ao editar tarefa', 'error');
    } finally {
        if (sucesso) {
            showMessage('Tarefa editada!', 'success');
        }
    }
}

function cancelEditTask(id, originalTitle) {
    displayTasks(allTasks);
}

function displayTasks(tasks) {
    const tasksList = document.getElementById('tasksList');
    const hideCompletedContainer = document.getElementById('hideCompletedContainer');
    tasksList.innerHTML = '';

    const hideCompleted = document.getElementById('hideCompletedCheckbox')?.checked;
    let filteredTasks = tasks;
    if (hideCompleted) {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (tasks.length === 0) {
        hideCompletedContainer.style.display = 'none';
    } else {
        hideCompletedContainer.style.display = '';
    }

    filteredTasks = filteredTasks.slice().sort((a, b) => a.completed - b.completed);

    if (filteredTasks.length === 0) {
        const li = document.createElement('li');
        li.className = 'empty-task';
        li.textContent = 'Nenhuma tarefa cadastrada.';
        tasksList.appendChild(li);
        return;
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''} ${task.priority || 'normal'}`;
        li.setAttribute('data-id', task.id);

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => toggleTask(task.id, task.completed));

        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.title;

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'task-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn-edit btn-small';
        editBtn.textContent = 'Editar';
        editBtn.onclick = () => startEditTask(task.id, task.title);

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-danger btn-small';
        deleteBtn.textContent = 'Excluir';
        deleteBtn.onclick = () => deleteTask(task.id);

        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(actionsDiv);

        tasksList.appendChild(li);
    });
}