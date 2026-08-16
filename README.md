# ⚡ TaskFlow &bull; Full-Stack Web App for Learning

A clean, modern, beginner-friendly full-stack application created to teach **Frontend**, **Backend REST APIs**, and **Cloud Deployment**.

---

## 🧭 System Architecture & Flow

```
┌────────────────────────────────┐         HTTP Requests (JSON)         ┌────────────────────────────────┐
│            FRONTEND            │ ───────────────────────────────────► │            BACKEND             │
│  (HTML5, CSS3, Vanilla JS)     │                                      │      (Node.js & Express)       │
│                                │ ◄─────────────────────────────────── │                                │
│  • DOM Elements                │          Responses + JWT Token       │  • Routes (/api/auth, /tasks)  │
│  • localStorage (JWT Token)    │                                      │  • Middleware (authMiddleware) │
│  • fetch() API Calls           │                                      │  • Controllers & bcryptjs      │
└────────────────────────────────┘                                      └───────────────┬────────────────┘
                                                                                        │
                                                                                        ▼
                                                                        ┌────────────────────────────────┐
                                                                        │            DATABASE            │
                                                                        │  (Local JSON Data Store / DB)  │
                                                                        └────────────────────────────────┘
```

---

## 🚀 Quick Start (Running Locally)

### 1. Install Backend Dependencies
Open your terminal in the `backend` folder:
```bash
cd backend
npm install
```

### 2. Start the Server
```bash
npm run dev
# or: npm start
```

### 3. Open the App in Your Browser
Simply navigate to:
```
http://localhost:5000
```
*(The Express server automatically serves both the backend API and the frontend dashboard).*

---

## 📚 What You Learn in This Project

### 1. 🎨 Frontend Layer ([`frontend/`](file:///c:/Users/manas/OneDrive/Desktop/authentication-controller/frontend))
* **Semantic HTML5**: Clean structure with modern accessible inputs and forms.
* **Modern CSS Design System**: Glassmorphism with CSS variables, responsive mobile-first layouts, and smooth micro-animations.
* **JavaScript Fetch API**: Making `GET`, `POST`, `PUT`, `DELETE` calls asynchronously without page refreshes.
* **Client-Side Auth**: Storing JWT tokens in `localStorage` and attaching them to request headers:
  ```javascript
  headers: {
    'Authorization': `Bearer ${token}`
  }
  ```
* **Live API Inspector**: Built-in visual panel that shows the exact request and response packets in real time.

---

### 2. ⚙️ Backend Layer ([`backend/`](file:///c:/Users/manas/OneDrive/Desktop/authentication-controller/backend))
* **REST API Conventions**: Organized routing and HTTP status codes (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`).
* **Password Hashing**: Protecting user passwords with `bcryptjs` before storage.
* **Stateless Authentication (JWT)**: Signing tokens with secret keys and decoding them with Express middleware.
* **MVC Pattern**: Separation of concerns into **Routes**, **Controllers**, and **Middleware**.

---

### 3. ☁️ Deployment Layer
* Follow the included [DEPLOYMENT.md](file:///c:/Users/manas/OneDrive/Desktop/authentication-controller/DEPLOYMENT.md) guide to deploy:
  * **Backend API** to **Render** or **Railway** (100% Free).
  * **Frontend** to **Vercel** or **Netlify** (100% Free).

---

## 🎯 Challenges to Practice Your Skills

Try adding these features to test your knowledge:
1. **Due Dates**: Add a date picker input on the frontend and store `dueDate` in the backend.
2. **Search / Sort**: Add a dropdown to sort tasks by creation date or priority.
3. **Password Update**: Create a new protected route `PUT /api/auth/update-password`.
