
import { useEffect, useState } from 'react'
import './App.css'

const API = 'http://localhost:5000/api/tasks'

function App() {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch tasks from MySQL through Express
  const fetchTasks = async () => {
    try {
      const response = await fetch(API)
      if (!response.ok) throw new Error('Could not load tasks')

      const data = await response.json()
      setTasks(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  // Add task
  const addTask = async () => {
    if (!newTask.trim()) return

    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTask })
      })

      if (!response.ok) throw new Error('Could not add task')

      setNewTask('')
      await fetchTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  // Toggle completion
  const toggleTask = async (task) => {
    try {
      const response = await fetch(`${API}/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed })
      })

      if (!response.ok) throw new Error('Could not update task')

      await fetchTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  // Delete task
  const deleteTask = async (id) => {
    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) throw new Error('Could not delete task')

      await fetchTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="app">
      <header>
        <h1>TaskFlow<span>.</span></h1>
        <p>DevOps Lifecycle Management</p>
      </header>

      <section className="dashboard">
        <h2>My Tasks</h2>
        <p>Manage your development journey.</p>

        <div className="task-input">
          <input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
            placeholder="Enter a new task..."
          />
          <button onClick={addTask}>Add Task</button>
        </div>

        {error && <p role="alert">{error}</p>}

        {loading ? (
          <p>Loading tasks...</p>
        ) : (
          <div className="task-list">
            {tasks.map(task => (
              <div className="task" key={task.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={Boolean(task.completed)}
                    onChange={() => toggleTask(task)}
                  />
                  <span className={task.completed ? 'done' : ''}>
                    {task.title}
                  </span>
                </label>
                <button onClick={() => deleteTask(task.id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        <footer>
          Completed: {tasks.filter(t => t.completed).length} / {tasks.length}
        </footer>
      </section>
    </main>
  )
}

export default App
  