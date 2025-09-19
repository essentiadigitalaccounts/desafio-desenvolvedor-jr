const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'tasks.json');
const VALID_PRIORITIES = ['urgente', 'normal', 'baixa'];

app.use(cors());
app.use(express.json());


if (!fs.existsSync(DATA_FILE)) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify([]));
    } catch (err) {
        console.error('Erro ao criar arquivo de tarefas:', err);
        process.exit(1);
    }
}

// GET - Listar tarefas
app.get('/api/tasks', (req, res) => {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        let tasks = JSON.parse(data);

        const priorityOrder = { urgente: 1, normal: 2, baixa: 3 };

        tasks.sort((a, b) => {
            const pa = priorityOrder[a.priority] || 2;
            const pb = priorityOrder[b.priority] || 2;
            return pa - pb;
        });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao carregar tarefas' });
    }
});

// POST - Criar tarefa
app.post('/api/tasks', (req, res) => {
    try {
        const { title, priority } = req.body;
        if (!title) {
            return res.status(400).json({ error: 'Título é obrigatório' });
        }
        if (priority && !VALID_PRIORITIES.includes(priority)) {
            return res.status(400).json({ error: 'Prioridade inválida' });
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        const tasks = JSON.parse(data);

        const newTask = {
            id: Date.now(),
            title,
            completed: false,
            priority: priority || 'normal'
        };

        tasks.push(newTask);
        fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));

        res.status(201).json(newTask);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao criar tarefa' });
    }
});

// PUT - Atualizar tarefa
app.put('/api/tasks/:id', (req, res) => {
    try {
        const taskId = Number(req.params.id);
        const { completed, title, priority } = req.body;

        if (priority && !VALID_PRIORITIES.includes(priority)) {
            return res.status(400).json({ error: 'Prioridade inválida' });
        }

        const data = fs.readFileSync(DATA_FILE, 'utf8');
        const tasks = JSON.parse(data);

        const taskIndex = tasks.findIndex(task => task.id === taskId);

        if (taskIndex === -1) {
            return res.status(404).json({ error: 'Tarefa não encontrada' });
        }

        if (typeof completed !== 'undefined') {
            tasks[taskIndex].completed = completed;
        }
        if (typeof title === 'string' && title.trim() !== '') {
            tasks[taskIndex].title = title.trim();
        }
        if (priority) {
            tasks[taskIndex].priority = priority;
        }

        fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));

        res.json(tasks[taskIndex]);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar tarefa' });
    }
});

// DELETE - Remover tarefa
app.delete('/api/tasks/:id', (req, res) => {
    try {
        const taskId = Number(req.params.id);

        const data = fs.readFileSync(DATA_FILE, 'utf8');
        const tasks = JSON.parse(data);

        const filteredTasks = tasks.filter(task => task.id !== taskId);

        if (filteredTasks.length === tasks.length) {
            return res.status(404).json({ error: 'Tarefa não encontrada' });
        }

        fs.writeFileSync(DATA_FILE, JSON.stringify(filteredTasks, null, 2));

        res.json({ message: 'Tarefa removida' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao remover tarefa' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});