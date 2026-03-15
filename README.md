# 📋 TaskFlow — Task Management App

A simple Kanban board app where you can create boards, add tasks, and move them between **To Do → In Progress → Done**.

---

## 🛠 What This Project Uses

**Backend (Server)**

- Node.js + Express — handles the API
- MongoDB — stores data (users, boards, tasks)
- JWT — keeps users logged in

**Frontend (UI)**

- React — builds the interface
- Axios — sends requests to the server

---

## ⚙️ How to Run

> You need **2 terminals** — one for backend, one for frontend.

### Before you start

Install these if you don't have them:

- [Node.js](https://nodejs.org) — download LTS version
- [MongoDB](https://www.mongodb.com/try/download/community) — install and start it

---

### Terminal 1 — Start the Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

You should see:

```
MongoDB connected
TaskFlow server on port 5001
```

---

### Terminal 2 — Start the Frontend

```bash
cd frontend
npm install
npm start
```

Browser opens at **http://localhost:3000** ✅

---

## 📄 Pages

| Page       | URL          |
| ---------- | ------------ |
| Register   | `/register`  |
| Login      | `/login`     |
| My Boards  | `/`          |
| Board View | `/board/:id` |

---

## 📁 Files Explained

```
backend/
├── server.js          → starts the server
├── models/            → database structure (User, Board, Task)
├── routes/            → API endpoints (auth, boards, tasks)
├── middleware/auth.js → checks if user is logged in
└── .env.example       → config template (copy to .env)

frontend/
├── src/
│   ├── App.js                  → all page routes
│   ├── context/AuthContext.js  → stores login info
│   ├── pages/Dashboard.js      → shows your boards
│   └── pages/BoardView.js      → shows tasks on a board
```

---

## 🔑 Features

- ✅ Register and login
- ✅ Create boards with a colour
- ✅ Add tasks with priority (low / medium / high) and due date
- ✅ Move tasks by drag & drop
- ✅ Tasks turn red when overdue

---

## ❗ Common Problems

| Problem             | Fix                                      |
| ------------------- | ---------------------------------------- |
| MongoDB error       | Make sure MongoDB is running             |
| Port already in use | Change `PORT=5002` in `.env`             |
| npm error           | Run `npm install` again                  |
| Login not working   | Clear browser localStorage and try again |

---

## 📝 .env file (inside backend/)

```
MONGO_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your_secret_key
PORT=5001
```

> Copy `.env.example` → rename to `.env` — you don't need to change anything to run locally.
