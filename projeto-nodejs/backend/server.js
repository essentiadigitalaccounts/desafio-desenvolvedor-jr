const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'tasks.json');

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});


function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
  }
}

function readTasksSafe() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try {
    return JSON.parse(raw || '[]');
  } catch (e) {
    // se corromper, reseta e segue com []
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
    return [];
  }
}

// GET - Listar tarefas
app.get('/api/tasks', (req, res) => {
  try {
    const tasks = readTasksSafe();
    return res.json(tasks);            // <- return para encerrar
  } catch (error) {
    console.error('Erro ao carregar tarefas:', error);
    return res.status(500).json({ error: 'Erro ao carregar tarefas' });
  }
});

// POST - Criar tarefa
app.post('/api/tasks', (req, res) => {
  try {
    const { title } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Título é obrigatório' });
    }
    const tasks = readTasksSafe();
    const newTask = { id: Date.now(), title: String(title).trim(), completed: false };
    tasks.push(newTask);
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
    return res.status(201).json(newTask);   // <- return
  } catch (error) {
    console.error('Erro ao criar tarefa:', error);
    return res.status(500).json({ error: 'Erro ao criar tarefa' });
  }
});
// PUT - Atualizar tarefa
app.put('/api/tasks/:id', (req, res) => {
  try {
    const taskId = Number(req.params.id);         // <- converte para número
    if (Number.isNaN(taskId)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const { completed } = req.body;
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    const tasks = JSON.parse(data);

    const idx = tasks.findIndex(task => task.id === taskId);  // <- comparação numérica
    if (idx === -1) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }

    tasks[idx].completed = Boolean(completed);
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));

    return res.json(tasks[idx]);
  } catch (error) {
  console.error('Erro ao atualizar tarefa:', error);
  return res.status(500).json({ error: 'Erro ao atualizar tarefa' });
}

});

// DELETE - Remover tarefa
app.delete('/api/tasks/:id', (req, res) => {
  try {
    const taskId = Number(req.params.id);         // <- converte para número
    if (Number.isNaN(taskId)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const data = fs.readFileSync(DATA_FILE, 'utf8');
    const tasks = JSON.parse(data);

    const next = tasks.filter(task => task.id !== taskId);    // <- comparação numérica
    if (next.length === tasks.length) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }

    fs.writeFileSync(DATA_FILE, JSON.stringify(next, null, 2));
    return res.json({ message: 'Tarefa removida' });
  } catch (error) {
  console.error('Erro ao remover tarefa:', error);
  return res.status(500).json({ error: 'Erro ao remover tarefa' });
}

});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});