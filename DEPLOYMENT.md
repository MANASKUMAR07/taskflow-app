# 🚀 Step-by-Step Free Cloud Deployment Guide

This guide walks you through deploying your full-stack app online for free so anyone in the world can use it!

---

## Step 1: Push Code to GitHub

1. Create a free account at [GitHub.com](https://github.com/) if you haven't already.
2. Initialize Git in your project folder and push:
```bash
git init
git add .
git commit -m "Initial commit of TaskFlow app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/taskflow.git
git push -u origin main
```

---

## Step 2: Deploy the Backend to Render (Free)

[Render](https://render.com/) offers free hosting for Node.js backends.

1. Sign up / log in to [Render](https://render.com/).
2. Click **New +** &rarr; **Web Service**.
3. Connect your GitHub repository.
4. Fill in the deployment settings:
   - **Name:** `taskflow-backend`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
5. In **Environment Variables**, add:
   - `JWT_SECRET` = `your_strong_secret_key_here`
   - `PORT` = `5000`
6. Click **Create Web Service**.
7. Once deployed, Render will provide a live URL like:  
   `https://taskflow-backend.onrender.com`

---

## Step 3: Deploy the Frontend to Vercel (Free)

[Vercel](https://vercel.com/) is the fastest way to host frontend projects.

1. Sign up at [Vercel.com](https://vercel.com/).
2. Click **Add New...** &rarr; **Project**.
3. Import your GitHub repository.
4. In the configuration:
   - **Root Directory:** Edit to select `frontend`.
   - **Framework Preset:** `Other`
5. Click **Deploy**.
6. Vercel will give you a live production URL like:  
   `https://taskflow-frontend.vercel.app`

---

## Step 4: Connect Frontend to Backend

In `frontend/app.js`, make sure `API_BASE_URL` points to your live Render backend URL:
```javascript
const API_BASE_URL = 'https://taskflow-backend.onrender.com';
```
Push the update to GitHub, and Vercel will automatically re-deploy your frontend! 🎉
