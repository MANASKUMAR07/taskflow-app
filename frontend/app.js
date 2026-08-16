/**
 * ⚡ app.js - Full-Stack Client JavaScript with Live/Simulation Dual Mode
 * 
 * Features:
 * 1. Asynchronous HTTP requests using `fetch()` (GET, POST, PUT, DELETE)
 * 2. Real-time JWT token management with `localStorage`
 * 3. Dynamic DOM updates without page reloads
 * 4. Built-in Live API Inspector for educational learning
 * 5. Automatic fallback simulation mode so you can test right in the browser even before starting Node.js
 */

const API_BASE_URL = window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')
  ? (window.location.port === '5000' ? '' : 'http://localhost:5000')
  : '';

// Client State
let isBackendOnline = false;
let currentUser = null;
let currentToken = localStorage.getItem('taskflow_jwt_token') || null;
let cachedTasks = [];
let currentFilter = 'all';

// Mock DB for browser-only simulation mode
let mockLocalUsers = JSON.parse(localStorage.getItem('taskflow_mock_users') || '[]');
let mockLocalTasks = JSON.parse(localStorage.getItem('taskflow_mock_tasks') || '[]');

// DOM Elements
const authSection = document.getElementById('auth-section');
const dashboardSection = document.getElementById('dashboard-section');
const userProfileMenu = document.getElementById('user-profile-menu');
const displayUserName = document.getElementById('display-user-name');
const displayUserEmail = document.getElementById('display-user-email');
const userAvatarInitials = document.getElementById('user-avatar-initials');
const authAlert = document.getElementById('auth-alert');
const serverStatusPill = document.getElementById('server-status');
const serverStatusText = document.getElementById('server-status-text');

// Inspector Elements
const liveMethod = document.getElementById('live-method');
const liveUrl = document.getElementById('live-url');
const liveStatus = document.getElementById('live-status');
const livePayload = document.getElementById('live-payload');

// ==========================================================================
// 1. Initial Application Setup
// ==========================================================================
document.addEventListener('DOMContentLoaded', async () => {
  await checkServerHealth();

  if (currentToken) {
    await fetchUserProfile();
  } else {
    showAuthView();
  }

  document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
});

/**
 * Checks if the backend API is reachable
 */
async function checkServerHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`, { method: 'GET' });
    if (res.ok) {
      isBackendOnline = true;
      serverStatusPill.className = 'status-pill status-online';
      serverStatusText.textContent = 'Backend: Express Live';
      return;
    }
  } catch (err) {
    // Backend offline
  }

  isBackendOnline = false;
  serverStatusPill.className = 'status-pill status-online';
  serverStatusText.innerHTML = '<i class="ri-sparkling-fill"></i> Interactive Demo Mode';
}

// ==========================================================================
// 2. Authentication Flow (Login & Register)
// ==========================================================================

function switchAuthTab(tab) {
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const formLogin = document.getElementById('login-form');
  const formRegister = document.getElementById('register-form');

  hideAlert();

  if (tab === 'login') {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    formLogin.classList.remove('hidden');
    formRegister.classList.add('hidden');
  } else {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    formRegister.classList.remove('hidden');
    formLogin.classList.add('hidden');
  }
}

/**
 * Handle Login Form Submit
 */
async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const submitBtn = document.getElementById('login-submit-btn');

  submitBtn.disabled = true;
  submitBtn.innerText = 'Signing In...';
  hideAlert();

  try {
    logInspector('POST', '/api/auth/login', { email, password: '***' });

    if (isBackendOnline) {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      logInspectorResponse(response.status, data);

      if (!response.ok) throw new Error(data.message || 'Login failed.');

      saveAuthSession(data.token, data.user);
    } else {
      // Offline / Demo Simulation
      await simulateDelay(350);
      let user = mockLocalUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
      
      // Auto-create demo user if empty
      if (!user) {
        user = {
          id: 'usr_' + Date.now(),
          name: email.split('@')[0].toUpperCase() || 'Learner',
          email: email,
          createdAt: new Date().toISOString()
        };
        mockLocalUsers.push(user);
        localStorage.setItem('taskflow_mock_users', JSON.stringify(mockLocalUsers));
      }

      const mockToken = 'mock_jwt_' + btoa(JSON.stringify({ userId: user.id, email: user.email }));
      logInspectorResponse(200, { success: true, message: 'Logged in (Simulated API)', token: mockToken.substring(0, 25) + '...', user });
      saveAuthSession(mockToken, user);
    }

    showDashboardView();
    await fetchTasks();

  } catch (error) {
    showAlert(error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = `<span>Sign In to TaskFlow</span> <i class="ri-arrow-right-line"></i>`;
  }
}

/**
 * Handle Register Form Submit
 */
async function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  const submitBtn = document.getElementById('register-submit-btn');

  submitBtn.disabled = true;
  submitBtn.innerText = 'Creating Account...';
  hideAlert();

  try {
    logInspector('POST', '/api/auth/register', { name, email, password: '***' });

    if (isBackendOnline) {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();
      logInspectorResponse(response.status, data);

      if (!response.ok) throw new Error(data.message || 'Registration failed.');

      saveAuthSession(data.token, data.user);
    } else {
      // Offline / Demo Simulation
      await simulateDelay(350);
      const existing = mockLocalUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        throw new Error('An account with this email already exists.');
      }

      const newUser = {
        id: 'usr_' + Date.now(),
        name,
        email,
        createdAt: new Date().toISOString()
      };
      mockLocalUsers.push(newUser);
      localStorage.setItem('taskflow_mock_users', JSON.stringify(mockLocalUsers));

      const mockToken = 'mock_jwt_' + btoa(JSON.stringify({ userId: newUser.id, email: newUser.email }));
      logInspectorResponse(201, { success: true, message: 'Account Created (Simulated API)', token: mockToken.substring(0, 25) + '...', user: newUser });
      saveAuthSession(mockToken, newUser);
    }

    showDashboardView();
    await fetchTasks();

  } catch (error) {
    showAlert(error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = `<span>Create Free Account</span> <i class="ri-user-follow-line"></i>`;
  }
}

/**
 * Fetch current user profile with token
 */
async function fetchUserProfile() {
  try {
    logInspector('GET', '/api/auth/me (Bearer Token)');

    if (isBackendOnline) {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: { 'Authorization': `Bearer ${currentToken}` }
      });

      if (response.ok) {
        const data = await response.json();
        logInspectorResponse(response.status, data);
        currentUser = data.user;
        showDashboardView();
        await fetchTasks();
        return;
      }
    } else {
      // Restore from local user session
      const savedUser = mockLocalUsers[0] || {
        id: 'usr_demo',
        name: 'Full-Stack Learner',
        email: 'learner@example.com'
      };
      currentUser = savedUser;
      showDashboardView();
      await fetchTasks();
      return;
    }
  } catch (err) {
    console.error('Session restore error:', err);
  }
  handleLogout();
}

function saveAuthSession(token, user) {
  currentToken = token;
  currentUser = user;
  localStorage.setItem('taskflow_jwt_token', token);
}

function handleLogout() {
  currentToken = null;
  currentUser = null;
  cachedTasks = [];
  localStorage.removeItem('taskflow_jwt_token');
  showAuthView();
}

// ==========================================================================
// 3. UI State Transitions
// ==========================================================================

function showAuthView() {
  authSection.classList.remove('hidden');
  dashboardSection.classList.add('hidden');
  userProfileMenu.classList.add('hidden');
}

function showDashboardView() {
  authSection.classList.add('hidden');
  dashboardSection.classList.remove('hidden');
  userProfileMenu.classList.remove('hidden');

  if (currentUser) {
    displayUserName.textContent = currentUser.name;
    displayUserEmail.textContent = currentUser.email;
    userAvatarInitials.textContent = currentUser.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }
}

function showAlert(message, type = 'error') {
  authAlert.textContent = message;
  authAlert.className = `alert alert-${type}`;
  authAlert.classList.remove('hidden');
}

function hideAlert() {
  authAlert.classList.add('hidden');
}

// ==========================================================================
// 4. Tasks CRUD API Calls
// ==========================================================================

/**
 * Fetch Tasks (GET /api/tasks)
 */
async function fetchTasks() {
  try {
    logInspector('GET', '/api/tasks');

    if (isBackendOnline) {
      const response = await fetch(`${API_BASE_URL}/api/tasks`, {
        headers: { 'Authorization': `Bearer ${currentToken}` }
      });
      const data = await response.json();
      logInspectorResponse(response.status, data);

      if (response.ok) {
        cachedTasks = data.tasks || [];
      }
    } else {
      // If empty mock tasks, populate beginner sample tasks
      if (mockLocalTasks.length === 0) {
        mockLocalTasks = [
          { id: 'tsk_1', title: 'Learn Frontend: HTML5 & CSS3 layout', category: 'Frontend', priority: 'high', completed: true, createdAt: new Date().toISOString() },
          { id: 'tsk_2', title: 'Understand REST APIs: GET, POST, PUT, DELETE', category: 'Backend', priority: 'high', completed: true, createdAt: new Date().toISOString() },
          { id: 'tsk_3', title: 'Deploy App to Render and Vercel for free', category: 'DevOps', priority: 'medium', completed: false, createdAt: new Date().toISOString() }
        ];
        localStorage.setItem('taskflow_mock_tasks', JSON.stringify(mockLocalTasks));
      }
      cachedTasks = [...mockLocalTasks];
      logInspectorResponse(200, { success: true, count: cachedTasks.length, tasks: cachedTasks });
    }

    filterAndRenderTasks();
  } catch (error) {
    console.error('Error fetching tasks:', error);
  }
}

/**
 * Create Task (POST /api/tasks)
 */
async function handleCreateTask(event) {
  event.preventDefault();
  const titleInput = document.getElementById('task-title');
  const categoryInput = document.getElementById('task-category');
  const priorityInput = document.getElementById('task-priority');

  const title = titleInput.value.trim();
  const category = categoryInput.value;
  const priority = priorityInput.value;

  if (!title) return;

  try {
    logInspector('POST', '/api/tasks', { title, category, priority });

    if (isBackendOnline) {
      const response = await fetch(`${API_BASE_URL}/api/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify({ title, category, priority })
      });

      const data = await response.json();
      logInspectorResponse(response.status, data);

      if (response.ok) {
        titleInput.value = '';
        cachedTasks.unshift(data.task);
        filterAndRenderTasks();
      }
    } else {
      // Demo mode
      await simulateDelay(200);
      const newTask = {
        id: 'tsk_' + Date.now(),
        title,
        category,
        priority,
        completed: false,
        createdAt: new Date().toISOString()
      };
      mockLocalTasks.unshift(newTask);
      localStorage.setItem('taskflow_mock_tasks', JSON.stringify(mockLocalTasks));
      cachedTasks.unshift(newTask);
      titleInput.value = '';
      logInspectorResponse(201, { success: true, message: 'Task created', task: newTask });
      filterAndRenderTasks();
    }
  } catch (error) {
    console.error('Error creating task:', error);
  }
}

/**
 * Toggle Task Completion (PUT /api/tasks/:id)
 */
async function toggleTaskStatus(id, completed) {
  try {
    logInspector('PUT', `/api/tasks/${id}`, { completed });

    if (isBackendOnline) {
      const response = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify({ completed })
      });

      const data = await response.json();
      logInspectorResponse(response.status, data);

      if (response.ok) {
        const taskIndex = cachedTasks.findIndex((t) => t.id === id);
        if (taskIndex !== -1) cachedTasks[taskIndex].completed = completed;
      }
    } else {
      const taskIndex = mockLocalTasks.findIndex((t) => t.id === id);
      if (taskIndex !== -1) {
        mockLocalTasks[taskIndex].completed = completed;
        localStorage.setItem('taskflow_mock_tasks', JSON.stringify(mockLocalTasks));
      }
      const cIndex = cachedTasks.findIndex((t) => t.id === id);
      if (cIndex !== -1) cachedTasks[cIndex].completed = completed;

      logInspectorResponse(200, { success: true, message: 'Task updated', updatedStatus: completed });
    }

    filterAndRenderTasks();
  } catch (error) {
    console.error('Error updating task:', error);
  }
}

/**
 * Delete Task (DELETE /api/tasks/:id)
 */
async function deleteTask(id) {
  try {
    logInspector('DELETE', `/api/tasks/${id}`);

    if (isBackendOnline) {
      const response = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${currentToken}` }
      });
      const data = await response.json();
      logInspectorResponse(response.status, data);

      if (response.ok) {
        cachedTasks = cachedTasks.filter((t) => t.id !== id);
      }
    } else {
      mockLocalTasks = mockLocalTasks.filter((t) => t.id !== id);
      localStorage.setItem('taskflow_mock_tasks', JSON.stringify(mockLocalTasks));
      cachedTasks = cachedTasks.filter((t) => t.id !== id);
      logInspectorResponse(200, { success: true, message: 'Task deleted successfully' });
    }

    filterAndRenderTasks();
  } catch (error) {
    console.error('Error deleting task:', error);
  }
}

// ==========================================================================
// 5. Task Rendering & Filtering
// ==========================================================================

function setTaskFilter(filter, buttonEl) {
  currentFilter = filter;
  document.querySelectorAll('.filter-tab').forEach((tab) => tab.classList.remove('active'));
  buttonEl.classList.add('active');
  filterAndRenderTasks();
}

function filterAndRenderTasks() {
  const container = document.getElementById('task-list-container');
  const emptyState = document.getElementById('empty-state');
  const searchQuery = document.getElementById('task-search-input')?.value.toLowerCase() || '';

  let filtered = cachedTasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery) ||
                          task.category.toLowerCase().includes(searchQuery);

    if (!matchesSearch) return false;
    if (currentFilter === 'pending') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  container.innerHTML = filtered.map((task) => `
    <div class="task-item ${task.completed ? 'completed' : ''}" id="task-${task.id}">
      <input 
        type="checkbox" 
        class="task-checkbox" 
        ${task.completed ? 'checked' : ''} 
        onchange="toggleTaskStatus('${task.id}', this.checked)"
        title="Mark complete"
      >
      <div class="task-body">
        <div class="task-title">${escapeHTML(task.title)}</div>
        <div class="task-meta">
          <span class="tag-category">${escapeHTML(task.category)}</span>
          <span class="tag-priority-${task.priority}">● ${task.priority.toUpperCase()}</span>
          <span class="text-subtle">• ${new Date(task.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="btn-icon-danger" onclick="deleteTask('${task.id}')" title="Delete Task">
          <i class="ri-delete-bin-line"></i>
        </button>
      </div>
    </div>
  `).join('');
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

function simulateDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ==========================================================================
// 6. Educational API Live Inspector Helpers
// ==========================================================================

function logInspector(method, url, requestBody = null) {
  if (!liveMethod) return;
  liveMethod.textContent = method;
  liveUrl.textContent = url;
  liveStatus.textContent = 'Sending...';
  liveStatus.style.color = '#f59e0b';
  livePayload.textContent = requestBody 
    ? `Request Body:\n${JSON.stringify(requestBody, null, 2)}`
    : `Headers: {\n  Authorization: "Bearer ${currentToken ? currentToken.substring(0, 20) + '...' : 'none'}"\n}`;
}

function logInspectorResponse(status, data) {
  if (!liveStatus) return;
  liveStatus.textContent = `${status} ${status < 400 ? 'OK' : 'Error'}`;
  liveStatus.style.color = status < 400 ? '#10b981' : '#ef4444';
  livePayload.textContent = `Response (${status}):\n${JSON.stringify(data, null, 2)}`;
}

function toggleGuideModal(show) {
  const modal = document.getElementById('guide-modal');
  if (show) modal.classList.remove('hidden');
  else modal.classList.add('hidden');
}
