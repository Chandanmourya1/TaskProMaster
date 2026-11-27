const http = require('http');

// Helper to make HTTP request
function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          resolve({ status: res.statusCode, headers: res.headers, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  process.env.PORT = '5055';
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/todoapp_test';

  console.log('🧪 Starting Express test server on port 5055...');
  // Require and start server
  const express = require('express');
  const cors = require('cors');
  const { connectDB } = require('./config/db');

  const app = express();
  await connectDB();

  app.use(cors());
  app.use(express.json());
  app.use('/api/todos', require('./routes/todoRoutes'));

  app.get('/', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'API Root' });
  });

  app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK' });
  });

  const server = app.listen(5055);
  await new Promise((r) => setTimeout(r, 600));

  console.log('✅ Server listening on port 5055. Running test suite...\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Test Root /
    const rootRes = await request({ host: 'localhost', port: 5055, path: '/', method: 'GET' });
    assert(rootRes.status === 200, `GET / returns status 200 (got ${rootRes.status})`);

    // 2. Test Health /api/health
    const healthRes = await request({ host: 'localhost', port: 5055, path: '/api/health', method: 'GET' });
    assert(healthRes.status === 200, `GET /api/health returns status 200 (got ${healthRes.status})`);

    // 3. Test Stats /api/todos/stats
    const statsRes = await request({ host: 'localhost', port: 5055, path: '/api/todos/stats', method: 'GET' });
    assert(statsRes.status === 200, `GET /api/todos/stats returns status 200`);
    assert(typeof statsRes.data.total === 'number', `Stats contains 'total' count (${statsRes.data.total})`);
    assert(typeof statsRes.data.completed === 'number', `Stats contains 'completed' count (${statsRes.data.completed})`);
    assert(typeof statsRes.data.pending === 'number', `Stats contains 'pending' count (${statsRes.data.pending})`);

    // 4. Test GET /api/todos
    const todosRes = await request({ host: 'localhost', port: 5055, path: '/api/todos', method: 'GET' });
    assert(todosRes.status === 200, `GET /api/todos returns status 200`);
    assert(Array.isArray(todosRes.data), `GET /api/todos returns array of tasks (count: ${todosRes.data.length})`);

    // 5. Test POST /api/todos (Create Task)
    const newTaskPayload = {
      title: 'Automated Test Task 1',
      description: 'Testing task creation, priorities, and subtasks',
      category: 'Work',
      priority: 'Urgent',
      dueDate: new Date(Date.now() + 86400000).toISOString(),
      subtasks: [
        { title: 'Subtask Alpha', completed: false },
        { title: 'Subtask Beta', completed: false },
      ],
    };
    const createRes = await request(
      {
        host: 'localhost',
        port: 5055,
        path: '/api/todos',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      newTaskPayload
    );
    assert(createRes.status === 201, `POST /api/todos returns status 201 Created (got ${createRes.status})`);
    const createdTask = createRes.data;
    const createdId = createdTask._id || createdTask.id;
    assert(createdTask.title === 'Automated Test Task 1', `Created task title matches`);
    assert(createdTask.completed === false, `New task starts with completed=false`);
    assert(createdTask.priority === 'Urgent', `New task priority is Urgent`);
    assert(createdTask.subtasks && createdTask.subtasks.length === 2, `New task has 2 subtasks`);

    // 6. Test PATCH /api/todos/:id/toggle (Toggle complete)
    const toggleRes = await request({
      host: 'localhost',
      port: 5055,
      path: `/api/todos/${createdId}/toggle`,
      method: 'PATCH',
    });
    assert(toggleRes.status === 200, `PATCH /api/todos/:id/toggle returns status 200`);
    assert(toggleRes.data.completed === true, `Task status successfully toggled to completed=true`);

    // Toggle back to false
    const toggleBackRes = await request({
      host: 'localhost',
      port: 5055,
      path: `/api/todos/${createdId}/toggle`,
      method: 'PATCH',
    });
    assert(toggleBackRes.data.completed === false, `Task status successfully toggled back to completed=false`);

    // 7. Test PUT /api/todos/:id (Update Task)
    const updateRes = await request(
      {
        host: 'localhost',
        port: 5055,
        path: `/api/todos/${createdId}`,
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        title: 'Updated Test Task Title',
        priority: 'Low',
      }
    );
    assert(updateRes.status === 200, `PUT /api/todos/:id returns status 200`);
    assert(updateRes.data.title === 'Updated Test Task Title', `Task title updated successfully`);
    assert(updateRes.data.priority === 'Low', `Task priority updated to Low`);

    // 8. Test Search & Filters
    const searchRes = await request({
      host: 'localhost',
      port: 5055,
      path: '/api/todos?search=Updated',
      method: 'GET',
    });
    assert(searchRes.status === 200, `GET /api/todos?search=Updated returns 200`);
    assert(
      searchRes.data.some((t) => (t._id || t.id) === createdId),
      `Search query returns the created task`
    );

    // 9. Test DELETE /api/todos/:id
    const deleteRes = await request({
      host: 'localhost',
      port: 5055,
      path: `/api/todos/${createdId}`,
      method: 'DELETE',
    });
    assert(deleteRes.status === 200, `DELETE /api/todos/:id returns status 200`);

    // Verify task is deleted
    const verifyList = await request({ host: 'localhost', port: 5055, path: '/api/todos', method: 'GET' });
    const exists = verifyList.data.some((t) => (t._id || t.id) === createdId);
    assert(!exists, `Deleted task is no longer in task list`);

    console.log(`\n========================================`);
    console.log(`🏁 API Test Results: ${passed} Passed, ${failed} Failed`);
    console.log(`========================================\n`);

    server.close();
    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Unexpected error during testing:', err);
    server.close();
    process.exit(1);
  }
}

runTests();
