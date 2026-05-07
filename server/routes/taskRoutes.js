const express = require('express');
const router = express.Router();
const { getTask, updateTask, deleteTask, updateTaskOrder } = require('../controllers/taskController');
const { getComments, addComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { updateTaskValidation, commentValidation } = require('../utils/validators');

router.get('/:id', protect, getTask);
router.put('/:id', protect, updateTaskValidation, validate, updateTask);
router.delete('/:id', protect, deleteTask);
router.patch('/:id/order', protect, updateTaskOrder);

// Comments on tasks
router.get('/:id/comments', protect, getComments);
router.post('/:id/comments', protect, commentValidation, validate, addComment);

module.exports = router;
