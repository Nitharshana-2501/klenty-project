# Student Mini Project Management Portal

A full-stack task management web application built with the MERN stack.

## Features

- Task Creation and Management (Create, Read, Update, Delete)
- Dashboard Statistics — Total, Pending, In Progress, Completed
- Search Tasks by Title and Description
- Filter Tasks by Status
- Sort Tasks by Created Date (Newest / Oldest)
- Responsive UI for Desktop, Tablet, Mobile
- Dark Mode with Local Storage Persistence
- Loading Indicators and Empty State Screens
- Toast Notifications and Confirmation Modals
- Client-side and Server-side Validation
- Centralized Error Handling
- MongoDB with Automatic In-Memory Fallback
- Modern UI built with React, Vite, and Tailwind CSS

## Tech Stack

**Frontend:** React 19, Vite, Tailwind CSS v4, Axios, React Hot Toast, Lucide React

**Backend:** Node.js, Express.js, MongoDB, Mongoose, Express Validator

## Project Structure

```
klenty-project/
├── backend/
│   ├── middleware/errorHandler.js
│   ├── models/Task.js
│   ├── routes/tasks.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Dashboard.jsx
    │   │   ├── TaskCard.jsx
    │   │   ├── TaskForm.jsx
    │   │   └── TaskList.jsx
    │   ├── services/api.js
    │   ├── App.jsx
    │   └── index.css
    └── package.json
```

## Getting Started

### Backend Setup
```bash
cd backend
npm install
# Create .env file with:
# PORT=5000
# MONGO_URI=your_mongodb_connection_string
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tasks | Get all tasks (search, filter, sort) |
| GET | /api/tasks/stats | Get dashboard statistics |
| GET | /api/tasks/:id | Get single task |
| POST | /api/tasks | Create new task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
