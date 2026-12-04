
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

// Test API
app.get('/', (req, res) => {
    res.send('TaskFlow API is running!');
});

// GET: Fetch all tasks
app.get('/api/tasks', async (req, res) => {
    try {
        const [tasks] = await db.execute(
            'SELECT * FROM tasks ORDER BY created_at DESC'
        );

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST: Create a new task
app.post('/api/tasks', async (req, res) => {
    try {
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                error: 'Task title is required'
            });
        }

        const [result] = await db.execute(
            'INSERT INTO tasks (title) VALUES (?)',
            [title.trim()]
        );

        res.status(201).json({
            message: 'Task created successfully',
            id: result.insertId,
            title: title.trim()
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT: Update task completion
app.put('/api/tasks/:id', async (req, res) => {
    try {
        const { completed } = req.body;
        const { id } = req.params;

        if (typeof completed !== 'boolean') {
            return res.status(400).json({
                error: 'Completed must be true or false'
            });
        }

        const [result] = await db.execute(
            'UPDATE tasks SET completed = ? WHERE id = ?',
            [completed, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Task not found'
            });
        }

        res.json({ message: 'Task updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE: Remove a task
app.delete('/api/tasks/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.execute(
            'DELETE FROM tasks WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Task not found'
            });
        }

        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create tasks table and start server
async function startServer() {
    try {
        await db.execute(`
            CREATE TABLE IF NOT EXISTS tasks (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                completed BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('MySQL connected successfully!');
        console.log('Tasks table is ready!');

        app.listen(process.env.PORT || 5000, () => {
            console.log(
                `Server running on port ${process.env.PORT || 5000}`
            );
        });

    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
}

startServer();
