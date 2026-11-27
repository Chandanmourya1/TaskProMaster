# ⚡ TaskMaster Pro - MERN Stack To-Do Application

An advanced, full-featured **MERN (MongoDB, Express, React, Node.js)** To-Do & Task Management Application engineered with a modern glassmorphic interface, dark/light theme switcher, subtask checklists, priority tiers, real-time analytics, and 100% responsive layout across mobile, tablet, and desktop devices.

---

## 🌟 Key Features

- 📝 **Full Task CRUD**: Create, view, edit, complete, uncomplete, and delete tasks.
- 🎯 **Priority Levels**: Color-coded badges for **Urgent**, **High**, **Medium**, and **Low** priorities.
- 📁 **Categories & Folders**: Organize tasks into **Work**, **Personal**, **Shopping**, **Health**, **Finance**, and **General**.
- ✅ **Dynamic Subtask Checklists**: Break down complex tasks into nested items with real-time completion tracking (`X/Y finished`).
- 📅 **Due Dates & Overdue Badges**: Track deadlines with automated red warning indicators for past-due tasks.
- 🔍 **Live Search & Multi-Filter**:
  - Instant keyword search across task titles and descriptions.
  - Filter by status (*All*, *Pending*, *Completed*, *Overdue*).
  - Sort by *Date Created*, *Due Date*, *Priority*, or *Alphabetical*.
- 📊 **Real-time Analytics Dashboard**:
  - Live metric cards for Total, Completed, Pending, and Overdue tasks.
  - Animated progress bar showing real-time completion rate %.
- 🎨 **Modern Glassmorphic UI**: High-contrast, polished interface with **Dark Mode** and **Light Mode** toggle.
- 📱 **100% Responsive Design**:
  - **Desktop**: Full persistent sidebar with 3-column auto-filling grid.
  - **Tablet**: Adaptive 2-column layout.
  - **Mobile**: Touch-friendly horizontal category chips, wrapped full-width search bar, 2x2 stats grid, and bottom-sheet creation modal.
- 🛡️ **Zero-Downtime Fallback Architecture**: Automatically connects to MongoDB (Atlas or Local); if MongoDB is unreachable, it seamlessly switches to an in-memory storage fallback so you can test and run out of the box!

---

## 🛠️ Tech Stack

### Frontend
- **React 18** – UI library
- **Vite** – High-performance bundler & dev server
- **Lucide React** – Clean, modern UI icon set
- **Axios** – HTTP client for REST API communication
- **Modern CSS3** – Custom properties, Glassmorphism, CSS Grid, and Flexbox

### Backend
- **Node.js** – Runtime environment
- **Express.js** – RESTful API server framework
- **MongoDB & Mongoose** – Schema definitions and database operations
- **CORS** – Cross-Origin Resource Sharing middleware
- **Dotenv** – Environment configuration management
- **Google DNS Resolver Fallback** – Eliminates Windows `querySrv ESERVFAIL` errors on Atlas SRV lookups

---

## 📁 Project Structure

```
Todo List/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB Mongoose connection & DNS fallback
│   ├── controllers/
│   │   └── todoController.js     # CRUD handlers, stats, search, & subtasks logic
│   ├── models/
│   │   └── Todo.js               # Mongoose schema for Tasks & Subtasks
│   ├── routes/
│   │   └── todoRoutes.js         # API route definitions (/api/todos)
│   ├── .env                      # Environment variables (PORT, MONGODB_URI)
│   ├── package.json              # Backend dependencies & test scripts
│   ├── server.js                 # Express server entry point
│   └── test-api.js               # 23-point automated test suite
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Glassmorphic header with search & theme switch
│   │   │   ├── Sidebar.jsx       # Category navigation & status filters
│   │   │   ├── StatsHeader.jsx   # Analytics cards & completion progress bar
│   │   │   ├── TaskCard.jsx      # Interactive task card with subtasks checklist
│   │   │   ├── TaskFormModal.jsx # Add/Edit modal dialog with subtask creator
│   │   │   └── SubtaskItem.jsx   # Inline subtask checklist item
│   │   ├── services/
│   │   │   └── api.js            # Axios client for REST API endpoints
│   │   ├── App.jsx               # Main React state & layout controller
│   │   ├── index.css             # Glassmorphism design system & responsive CSS
│   │   └── main.jsx              # Application DOM renderer
│   ├── index.html                # HTML entry point with Plus Jakarta Sans font
│   ├── package.json              # Frontend dependencies
│   └── vite.config.js            # Vite config with /api reverse proxy
└── README.md                     # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16.0 or higher)
- [npm](https://www.npmjs.com/) (bundled with Node.js)
- *(Optional)* [MongoDB Community Server](https://www.mongodb.com/try/download/community) or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster.

---

### Step 1: Clone or Navigate to the Project

```bash
cd "Todo List"
```

---

### Step 2: Setup & Start the Backend

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables in `backend/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/todoapp
   NODE_ENV=development
   ```
   > **Note for MongoDB Atlas Users**: Replace `MONGODB_URI` with your Atlas connection string:
   > ```env
   > MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxx.mongodb.net/todoapp?retryWrites=true&w=majority
   > ```

4. Start the backend development server:
   ```bash
   npm run dev
   # Or using standard node:
   npm start
   ```
   > Backend runs at: **`http://localhost:5000`**

---

### Step 3: Setup & Start the Frontend

1. Open a **new terminal** and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   > Frontend runs at: **`http://localhost:3000`**

4. Open your browser and visit:
   ```
   http://localhost:3000
   ```

---

## 🧪 Running Automated Tests

### Backend API Test Suite (23 Tests)
Run the automated test suite testing all endpoints, toggles, subtasks, validation, and analytics:

```bash
cd backend
npm test
```

Expected output:
```text
  ✅ PASS: GET / returns status 200 (got 200)
  ✅ PASS: GET /api/health returns status 200 (got 200)
  ✅ PASS: GET /api/todos/stats returns status 200
  ✅ PASS: Stats contains 'total' count
  ✅ PASS: Stats contains 'completed' count
  ✅ PASS: Stats contains 'pending' count
  ✅ PASS: GET /api/todos returns status 200
  ✅ PASS: POST /api/todos returns status 201 Created
  ✅ PASS: Created task title matches
  ✅ PASS: New task starts with completed=false
  ✅ PASS: New task priority is Urgent
  ✅ PASS: New task has 2 subtasks
  ✅ PASS: PATCH /api/todos/:id/toggle returns status 200
  ✅ PASS: Task status successfully toggled to completed=true
  ✅ PASS: Task status successfully toggled back to completed=false
  ✅ PASS: PUT /api/todos/:id returns status 200
  ✅ PASS: Task title updated successfully
  ✅ PASS: Task priority updated to Low
  ✅ PASS: GET /api/todos?search=Updated returns 200
  ✅ PASS: Search query returns the created task
  ✅ PASS: DELETE /api/todos/:id returns status 200
  ✅ PASS: Deleted task is no longer in task list

========================================
🏁 API Test Results: 23 Passed, 0 Failed
========================================
```

### Frontend Build Test
Verify that all React components, icons, and responsive styles compile without errors:

```bash
cd frontend
npm run build
```

---

## 📡 REST API Reference

| Method | Endpoint | Description | Query / Body Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | API status & endpoint directory | None |
| `GET` | `/api/health` | Health check endpoint | None |
| `GET` | `/api/todos` | Fetch all tasks | `?category=Work&priority=High&status=pending&search=report&sortBy=dueDate` |
| `GET` | `/api/todos/stats` | Dashboard metrics | Returns `{ total, completed, pending, overdue, completionRate }` |
| `POST` | `/api/todos` | Create a new task | `{ title*, description, category, priority, dueDate, subtasks }` |
| `PUT` | `/api/todos/:id` | Update an existing task | `{ title, description, category, priority, dueDate, subtasks }` |
| `PATCH`| `/api/todos/:id/toggle` | Toggle between Pending & Completed | None |
| `DELETE`| `/api/todos/:id` | Delete a task | None |

---

## 🎨 Design System & Theme Customization

The application uses CSS Custom Properties in `frontend/src/index.css`:
- **Light Theme**: Soft slate backgrounds (`#f8fafc`) with crisp white surface cards and high-contrast typography.
- **Dark Theme**: Deep navy/slate canvas (`#0b0f19`) with elevated card layers (`#1e293b`) and neon accent badges.
- **Micro-Interactions**: Hover lifts on task cards, checkmark animations, and responsive touch transitions.

---

## 📄 License

This project is licensed under the **MIT License** — feel free to use, modify, and distribute for personal or commercial projects.
