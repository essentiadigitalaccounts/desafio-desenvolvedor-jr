const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', loadTasks);

document.getElementById('taskInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        addTask();
    }
});

async function loadTasks() {
    try {
        const response = await fetch(`${API_URL}/tasks`);
        const tasks = await response.json();
        displayTasks(tasks);
    } catch (error) {
        console.error('Erro ao carregar tarefas:', error);
        alert('Erro ao carregar tarefas. Verifique se o servidor está rodando.');
    }
}

async function addTask() {
    const taskInput = document.getElementById('taskInput');
    const title = taskInput.value.trim();

    if (!title) {
        alert('Digite uma tarefa!');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title })
        });

        if (response.ok) {
            taskInput.value = '';
            loadTasks();
        }
    } catch (error) {
        alert('Erro ao adicionar tarefa');
    }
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
            loadTasks();
        }
    } catch (error) {
        alert('Erro ao atualizar tarefa');
    }
}

async function deleteTask(id) {
    if (!confirm('Excluir esta tarefa?')) return;

    try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadTasks();
        }
    } catch (error) {
        alert('Erro ao excluir tarefa');
    }
}

async function editTask(id, currentTitle) {
    const newTitle = prompt('Editar tarefa:', currentTitle);
    if (!newTitle || newTitle.trim() === currentTitle) return;

    try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title: newTitle.trim() })
        });

        if (response.ok) {
            loadTasks();
        } else {
            alert('Erro ao editar tarefa');
        }
    } catch (error) {
        alert('Erro ao editar tarefa');
    }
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
        loadTasks();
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
            loadTasks();
        } else {
            alert('Erro ao editar tarefa');
        }
    } catch {
        alert('Erro ao editar tarefa');
    }
}

function cancelEditTask(id, originalTitle) {
    loadTasks();
}

function displayTasks(tasks) {
    const tasksList = document.getElementById('tasksList');

    if (tasks.length === 0) {
        tasksList.innerHTML = '<li class="empty-task">Nenhuma tarefa</li>';
        return;
    }

    tasksList.innerHTML = tasks.map(task => `
        <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <input type="checkbox" 
                ${task.completed ? 'checked' : ''} 
                onchange="toggleTask(${task.id}, ${task.completed})">
            <span class="task-text">${task.title}</span>
            <div class="task-actions">
                <button class="btn-edit btn-small" onclick="startEditTask(${task.id}, '${task.title.replace(/'/g, "\\'")}')">
                    Editar
                </button>
                <button class="btn-danger btn-small" onclick="deleteTask(${task.id})">
                    Excluir
                </button>
            </div>
        </li>
    `).join('');
}