/**
 * 📦 db.js - Simple File-Based Database for Learning
 * 
 * In real production apps, you would connect to MongoDB or PostgreSQL.
 * For learning purposes, this lightweight module reads and writes data
 * to a local 'database.json' file using Node's 'fs' (file system) module.
 */

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.json');

// Ensure database file exists with initial structure
function initDB() {
  if (!fs.existsSync(DB_PATH)) {
    const initialData = {
      users: [],
      tasks: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

// Read whole DB
function readData() {
  initDB();
  try {
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database file:', error);
    return { users: [], tasks: [] };
  }
}

// Write to DB
function writeData(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing to database file:', error);
  }
}

// User Helpers
const UserDB = {
  findAll: () => readData().users,
  findById: (id) => readData().users.find((u) => u.id === id),
  findByEmail: (email) => readData().users.find((u) => u.email.toLowerCase() === email.toLowerCase()),
  create: (userData) => {
    const data = readData();
    const newUser = {
      id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      createdAt: new Date().toISOString(),
      ...userData
    };
    data.users.push(newUser);
    writeData(data);
    return newUser;
  }
};

// Task Helpers
const TaskDB = {
  findByUserId: (userId) => readData().tasks.filter((t) => t.userId === userId),
  findById: (id) => readData().tasks.find((t) => t.id === id),
  create: (taskData) => {
    const data = readData();
    const newTask = {
      id: 'tsk_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      createdAt: new Date().toISOString(),
      completed: false,
      ...taskData
    };
    data.tasks.push(newTask);
    writeData(data);
    return newTask;
  },
  update: (id, userId, updates) => {
    const data = readData();
    const index = data.tasks.findIndex((t) => t.id === id && t.userId === userId);
    if (index === -1) return null;

    data.tasks[index] = {
      ...data.tasks[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    writeData(data);
    return data.tasks[index];
  },
  delete: (id, userId) => {
    const data = readData();
    const initialLen = data.tasks.length;
    data.tasks = data.tasks.filter((t) => !(t.id === id && t.userId === userId));
    const wasDeleted = data.tasks.length < initialLen;
    if (wasDeleted) writeData(data);
    return wasDeleted;
  }
};

module.exports = {
  UserDB,
  TaskDB
};
