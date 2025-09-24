import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { formatDistanceToNow, isPast } from 'date-fns';

const TodoList = () => {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({ category: '', priority: '', status: '' });
  const [sortBy, setSortBy] = useState('');

  useEffect(() => {
    fetchTasks();
    const interval = setInterval(() => {
      checkReminders();
    }, 60000); // Check reminders every minute
    return () => clearInterval(interval);
  }, []);

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams({ ...filters, sortBy }).toString();
      const res = await axios.get(`http://localhost:5000/api/tasks?${params}`);
      setTasks(res.data);
    } catch (error) {
      toast.error('Error fetching tasks');
    }
  };

  const checkReminders = () => {
    const now = new Date();
    tasks.forEach(task => {
      if (task.status === 'pending' && new Date(task.dueDate) - now <= 24 * 60 * 60 * 1000) {
        toast.warning(`Reminder: "${task.title}" is due soon! (${formatDistanceToNow(new Date(task.dueDate))})`);
      }
    });
  };

  const updateTask = async (id, updates) => {
    try {
      const res = await axios.put(`http://localhost:5000/api/tasks/${id}`, updates);
      setTasks(tasks.map(t => (t._id === id ? res.data : t)));
      toast.success('Task updated!');
    } catch (error) {
      toast.error('Error updating task');
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`);
      setTasks(tasks.filter(t => t._id !== id));
      toast.success('Task deleted!');
    } catch (error) {
      toast.error('Error deleting task');
    }
  };

  const handleFilterChange = (e) => {
    const newFilters = { ...filters, [e.target.name]: e.target.value };
    setFilters(newFilters);
    // Fetch immediately after filter change
    fetchTasksWithParams(newFilters, sortBy);
  };

  const handleSortChange = (e) => {
    const newSortBy = e.target.value;
    setSortBy(newSortBy);
    // Fetch immediately after sort change
    fetchTasksWithParams(filters, newSortBy);
  };

  // Helper to fetch with specific params (avoids duplication)
  const fetchTasksWithParams = async (currentFilters, currentSortBy) => {
    try {
      const params = new URLSearchParams({ ...currentFilters, sortBy: currentSortBy }).toString();
      const res = await axios.get(`http://localhost:5000/api/tasks?${params}`);
      setTasks(res.data);
    } catch (error) {
      toast.error('Error fetching tasks');
    }
  };

  // Since backend handles filtering/sorting, filteredTasks is just tasks
  const filteredTasks = tasks;

  const getStatusBadge = (status) => {
    return <span className={`status-badge status-${status}`}>{status.toUpperCase()}</span>;
  };

  const completionPercentage = (taskList) => {
    const completed = taskList.filter(t => t.status === 'completed').length;
    return taskList.length > 0 ? Math.round((completed / taskList.length) * 100) : 0;
  };

  return (
    <div>
      <Link to="/add">Add New Task</Link>
      
      <div className="filters">
        <h2>Filters</h2>
        <select name="category" value={filters.category} onChange={handleFilterChange}>
          <option value="">All Categories</option>
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
          <option value="Custom">Custom</option>
        </select>
        <select name="priority" value={filters.priority} onChange={handleFilterChange}>
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select name="status" value={filters.status} onChange={handleFilterChange}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="sort-section">
        <h2>Sort By</h2>
        <select value={sortBy} onChange={handleSortChange}>
          <option value="">None</option>
          <option value="dueDate">Due Date</option>
          <option value="priority">Priority</option>
        </select>
        <button onClick={fetchTasks}>Refresh</button> {/* Renamed from "Apply" since changes apply immediately */}
      </div>

      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${completionPercentage(filteredTasks)}%` }} 
        />
      </div>
      <p className="progress-text">{completionPercentage(filteredTasks)}% Completed</p>

      <ul>
        {filteredTasks.map(task => (
          <li key={task._id} className={`priority-${task.priority}`}>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <p>
              Due: {formatDistanceToNow(new Date(task.dueDate))} 
              {isPast(new Date(task.dueDate)) && <span className="overdue"> (Overdue)</span>}
            </p>
            <p>Priority: {task.priority.toUpperCase()}</p>
            <p>Category: {task.category}</p>
            <div>{getStatusBadge(task.status)}</div>
            <select 
              value={task.status} 
              onChange={(e) => updateTask(task._id, { status: e.target.value })}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <button 
              className="delete-btn" 
              onClick={() => deleteTask(task._id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      {filteredTasks.length === 0 && (
        <p>No tasks found. <Link to="/add">Add one!</Link></p>
      )}
    </div>
  );
};

export default TodoList;