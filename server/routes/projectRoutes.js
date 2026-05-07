const express = require('express');
const router = express.Router();
const {
  getProjects, createProject, getProject,
  updateProject, deleteProject, addMember, removeMember,
} = require('../controllers/projectController');
const { getTasks, createTask } = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createProjectValidation, updateProjectValidation,
  createTaskValidation, addMemberValidation,
} = require('../utils/validators');

router.get('/', protect, getProjects);
router.post('/', protect, createProjectValidation, validate, createProject);
router.get('/:id', protect, getProject);
router.put('/:id', protect, updateProjectValidation, validate, updateProject);
router.delete('/:id', protect, deleteProject);

// Members
router.post('/:id/members', protect, addMemberValidation, validate, addMember);
router.delete('/:id/members/:uid', protect, removeMember);

// Tasks within project
router.get('/:id/tasks', protect, getTasks);
router.post('/:id/tasks', protect, createTaskValidation, validate, createTask);

module.exports = router;
