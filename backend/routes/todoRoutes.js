const express = require('express');
const router = express.Router();
const {
  getTodos,
  getStats,
  createTodo,
  updateTodo,
  toggleTodoComplete,
  deleteTodo,
} = require('../controllers/todoController');

router.get('/', getTodos);
router.get('/stats', getStats);
router.post('/', createTodo);
router.put('/:id', updateTodo);
router.patch('/:id/toggle', toggleTodoComplete);
router.delete('/:id', deleteTodo);

module.exports = router;
