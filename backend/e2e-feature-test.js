const http = require('http');

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function runE2E() {
  process.env.PORT = '5066';
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/todoapp_e2e';

  console.log('🚀 Launching E2E test server on port 5066...');
  const express = require('express');
  const cors = require('cors');
  const { connectDB } = require('./config/db');

  const app = express();
  await connectDB();
  app.use(cors());
  app.use(express.json());
  app.use('/api/todos', require('./routes/todoRoutes'));

  const server = app.listen(5066);
  await new Promise((r) => setTimeout(r, 600));

  let passed = 0;
  let failed = 0;
  function test(label, condition) {
    if (condition) {
      console.log(`  ✅ [PASS] ${label}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${label}`);
      failed++;
    }
  }

  const createdIds = [];

  try {
    console.log('\n--- 1. Testing Multi-Category & Priority Creation ---');
    const tasksToCreate = [
      {
        title: 'Complete System Architecture Review',
        description: 'Verify all backend models and controllers',
        category: 'Work',
        priority: 'Urgent',
        dueDate: new Date(Date.now() + 86400000).toISOString(),
      },
      {
        title: 'Weekly Grocery Stockup',
        description: 'Apples, milk, oats',
        category: 'Shopping',
        priority: 'Medium',
        subtasks: [
          { title: 'Fresh Apples', completed: false },
          { title: 'Oat Milk', completed: false },
        ],
      },
      {
        title: 'Cardio & Morning Run',
        description: '5km park run',
        category: 'Health',
        priority: 'High',
        dueDate: new Date(Date.now() - 3600000).toISOString(), // past due
      },
      {
        title: 'Review Monthly Budget',
        description: 'Track expenses in Excel',
        category: 'Finance',
        priority: 'Low',
      },
    ];

    for (const t of tasksToCreate) {
      const res = await request(
        { host: 'localhost', port: 5066, path: '/api/todos', method: 'POST', headers: { 'Content-Type': 'application/json' } },
        t
      );
      test(`Created task '${t.title}' in '${t.category}'`, res.status === 201);
      createdIds.push(res.data._id || res.data.id);
    }

    console.log('\n--- 2. Testing Subtask Checklist Operations ---');
    const shoppingId = createdIds[1];
    const getShopping = await request({ host: 'localhost', port: 5066, path: '/api/todos', method: 'GET' });
    const shoppingTask = getShopping.data.find((t) => (t._id || t.id) === shoppingId);
    test('Shopping task retrieved with 2 subtasks', shoppingTask && shoppingTask.subtasks.length === 2);

    // Update first subtask to completed
    const updatedSubtasks = [...shoppingTask.subtasks];
    updatedSubtasks[0].completed = true;
    const subtaskUpdateRes = await request(
      { host: 'localhost', port: 5066, path: `/api/todos/${shoppingId}`, method: 'PUT', headers: { 'Content-Type': 'application/json' } },
      { subtasks: updatedSubtasks }
    );
    test('Subtask 1 toggled to completed=true and saved', subtaskUpdateRes.status === 200 && subtaskUpdateRes.data.subtasks[0].completed === true);

    console.log('\n--- 3. Testing Task Completion Toggling ---');
    const workId = createdIds[0];
    const toggleRes = await request({ host: 'localhost', port: 5066, path: `/api/todos/${workId}/toggle`, method: 'PATCH' });
    test('Work task completed status toggled to true', toggleRes.status === 200 && toggleRes.data.completed === true);

    console.log('\n--- 4. Testing Analytics & Calculation Accuracy ---');
    const statsRes = await request({ host: 'localhost', port: 5066, path: '/api/todos/stats', method: 'GET' });
    test('Analytics returned status 200', statsRes.status === 200);
    test(`Total tasks count matches (expected >= 4, got ${statsRes.data.total})`, statsRes.data.total >= 4);
    test(`Completed count accurately recorded (got ${statsRes.data.completed})`, statsRes.data.completed >= 1);
    test(`Pending count accurately recorded (got ${statsRes.data.pending})`, statsRes.data.pending >= 3);
    test(`Completion rate percentage is numeric and > 0 (got ${statsRes.data.completionRate}%)`, statsRes.data.completionRate > 0);

    console.log('\n--- 5. Testing Category, Priority, & Status Filtering ---');
    const workFilterRes = await request({ host: 'localhost', port: 5066, path: '/api/todos?category=Work', method: 'GET' });
    test('Filter by category=Work returns only Work tasks', workFilterRes.data.every((t) => t.category === 'Work'));

    const priorityFilterRes = await request({ host: 'localhost', port: 5066, path: '/api/todos?priority=Urgent', method: 'GET' });
    test('Filter by priority=Urgent returns only Urgent tasks', priorityFilterRes.data.every((t) => t.priority === 'Urgent'));

    const completedFilterRes = await request({ host: 'localhost', port: 5066, path: '/api/todos?status=completed', method: 'GET' });
    test('Filter by status=completed returns completed tasks', completedFilterRes.data.every((t) => t.completed === true));

    console.log('\n--- 6. Testing Live Search Query ---');
    const searchRes = await request({ host: 'localhost', port: 5066, path: '/api/todos?search=Grocery', method: 'GET' });
    test('Search for "Grocery" finds the Shopping task', searchRes.data.length >= 1 && searchRes.data[0].title.includes('Grocery'));

    console.log('\n--- 7. Cleaning Up Test Data ---');
    for (const id of createdIds) {
      const delRes = await request({ host: 'localhost', port: 5066, path: `/api/todos/${id}`, method: 'DELETE' });
      test(`Cleaned up test task ${id}`, delRes.status === 200);
    }

    console.log(`\n==============================================`);
    console.log(`🏁 Complete E2E Suite: ${passed} Passed, ${failed} Failed`);
    console.log(`==============================================\n`);

    server.close();
    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('E2E Test Execution Error:', err);
    server.close();
    process.exit(1);
  }
}

runE2E();
