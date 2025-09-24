import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import TodoList from './components/TodoList';
import AddTask from './components/AddTask';

function App() {
  return (
    <Router>
      <div className="App">
        <h1>Todo List App</h1>
        <Routes>
          <Route path="/" element={<TodoList />} />
          <Route path="/add" element={<AddTask />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;