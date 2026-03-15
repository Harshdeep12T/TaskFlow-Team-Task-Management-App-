import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const COLUMNS = [
  { key: 'todo', label: 'To Do' },
  { key: 'inprogress', label: 'In Progress' },
  { key: 'done', label: 'Done' }
];

export default function BoardView() {
  const { id } = useParams();
  const { user } = useAuth();
  const [board, setBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({ title:'', description:'', priority:'medium', dueDate:'' });
  const [dragTask, setDragTask] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const fetchData = async () => {
    const [boardRes, taskRes] = await Promise.all([
      axios.get(`/api/boards/${id}`),
      axios.get(`/api/tasks/board/${id}`)
    ]);
    setBoard(boardRes.data);
    setTasks(taskRes.data);
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    await axios.post('/api/tasks', { board: id, ...newTask });
    setShowModal(false);
    setNewTask({ title:'', description:'', priority:'medium', dueDate:'' });
    fetchData();
  };

  const handleStatusChange = async (taskId, newStatus) => {
    await axios.put(`/api/tasks/${taskId}`, { status: newStatus });
    fetchData();
  };

  const handleDelete = async (taskId) => {
    await axios.delete(`/api/tasks/${taskId}`);
    fetchData();
  };

  // Drag and drop
  const onDragStart = (task) => setDragTask(task);
  const onDragOver = (e, col) => { e.preventDefault(); setDragOverCol(col); };
  const onDrop = async (col) => {
    if (dragTask && dragTask.status !== col) {
      await handleStatusChange(dragTask._id, col);
    }
    setDragTask(null); setDragOverCol(null);
  };

  const isOverdue = (due) => due && new Date(due) < new Date();

  if (!board) return <div className="loading">Loading board...</div>;

  return (
    <div>
      <div className="board-header">
        <div>
          <Link to="/" style={{color:'#0052cc',fontSize:'0.88rem',textDecoration:'none'}}>← Boards</Link>
          <h1 style={{marginTop:4}}>{board.name}</h1>
          {board.description && <p style={{color:'#5e6c84',fontSize:'0.9rem',marginTop:4}}>{board.description}</p>}
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Task</button>
      </div>

      <div className="kanban">
        {COLUMNS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.key);
          return (
            <div key={col.key} className={`column ${dragOverCol === col.key ? 'drag-over' : ''}`}
              onDragOver={e => onDragOver(e, col.key)}
              onDrop={() => onDrop(col.key)}>
              <div className="column-header">
                <h3>{col.label}</h3>
                <span className="count">{colTasks.length}</span>
              </div>
              {colTasks.map(task => (
                <div key={task._id} className="task-card" draggable
                  onDragStart={() => onDragStart(task)}>
                  <h4>{task.title}</h4>
                  {task.description && <p>{task.description}</p>}
                  <div className="task-footer">
                    <span className={`priority-badge priority-${task.priority}`}>{task.priority}</span>
                    <button className="btn btn-danger" onClick={() => handleDelete(task._id)}>✕</button>
                  </div>
                  {task.dueDate && (
                    <p className={`due-date ${isOverdue(task.dueDate) && task.status !== 'done' ? 'overdue' : ''}`}>
                      📅 {new Date(task.dueDate).toLocaleDateString()}
                      {isOverdue(task.dueDate) && task.status !== 'done' ? ' – Overdue!' : ''}
                    </p>
                  )}
                  <div style={{marginTop:8,display:'flex',gap:4}}>
                    {COLUMNS.filter(c => c.key !== col.key).map(c => (
                      <button key={c.key} className="btn btn-ghost btn-sm" style={{fontSize:'0.75rem',padding:'2px 7px'}}
                        onClick={() => handleStatusChange(task._id, c.key)}>
                        → {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {dragOverCol === col.key && <div className="drop-zone drag-over" />}
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Add Task</h3>
            <form onSubmit={handleCreateTask}>
              <div className="form-group"><label>Title *</label><input value={newTask.title} onChange={e=>setNewTask({...newTask,title:e.target.value})} required /></div>
              <div className="form-group"><label>Description</label><textarea value={newTask.description} onChange={e=>setNewTask({...newTask,description:e.target.value})} /></div>
              <div className="form-group">
                <label>Priority</label>
                <select value={newTask.priority} onChange={e=>setNewTask({...newTask,priority:e.target.value})}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="form-group"><label>Due Date</label><input type="date" value={newTask.dueDate} onChange={e=>setNewTask({...newTask,dueDate:e.target.value})} /></div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
