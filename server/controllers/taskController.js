const Task = require('../models/Task');
const Project = require('../models/Project');
const Comment = require('../models/Comment');
const createNotification = require('../utils/createNotification');
const { getIO } = require('../config/socket');

// @desc    Get all tasks for a project
// @route   GET /api/projects/:id/tasks
const getTasks = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isOwner && !isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const tasks = await Task.find({ project: req.params.id })
      .populate('assignee', 'name email avatar')
      .populate('reporter', 'name email avatar')
      .sort('order');

    const taskIds = tasks.map((t) => t._id);
    const commentCounts = await Comment.aggregate([
      { $match: { task: { $in: taskIds } } },
      { $group: { _id: '$task', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    commentCounts.forEach((c) => {
      countMap[c._id.toString()] = c.count;
    });

    const tasksWithComments = tasks.map((t) => ({
      ...t.toObject(),
      commentCount: countMap[t._id.toString()] || 0,
    }));

    res.status(200).json({ success: true, data: tasksWithComments });
  } catch (err) {
    next(err);
  }
};

// @desc    Create task
// @route   POST /api/projects/:id/tasks
const createTask = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isOwner && !isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const maxOrder = await Task.findOne({
      project: req.params.id,
      status: req.body.status || 'todo',
    }).sort('-order');

    const task = await Task.create({
      ...req.body,
      project: req.params.id,
      reporter: req.user._id,
      order: maxOrder ? maxOrder.order + 1 : 0,
    });

    const populatedTask = await Task.findById(task._id)
      .populate('assignee', 'name email avatar')
      .populate('reporter', 'name email avatar');

    try {
      const io = getIO();
      io.to(`project:${req.params.id}`).emit('task:created', {
        ...populatedTask.toObject(),
        commentCount: 0,
      });
    } catch (e) {}

    if (req.body.assignee && req.body.assignee !== req.user._id.toString()) {
      await createNotification({
        userId: req.body.assignee,
        message: `You were assigned to task "${task.title}"`,
        type: 'assignment',
        link: `/tasks/${task._id}`,
      });
    }

    res.status(201).json({
      success: true,
      data: { ...populatedTask.toObject(), commentCount: 0 },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single task with comments
// @route   GET /api/tasks/:id
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email avatar')
      .populate('reporter', 'name email avatar')
      .populate('project', 'name');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const project = await Project.findById(task.project._id || task.project);
    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isOwner && !isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const comments = await Comment.find({ task: task._id })
      .populate('author', 'name email avatar')
      .sort('createdAt');

    res.status(200).json({
      success: true,
      data: { ...task.toObject(), comments },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const project = await Project.findById(task.project);
    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isOwner && !isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const oldAssignee = task.assignee?.toString();

    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('assignee', 'name email avatar')
      .populate('reporter', 'name email avatar');

    try {
      const io = getIO();
      const commentCount = await Comment.countDocuments({ task: task._id });
      io.to(`project:${task.project}`).emit('task:updated', {
        ...task.toObject(),
        commentCount,
      });
    } catch (e) {}

    if (
      req.body.assignee &&
      req.body.assignee !== oldAssignee &&
      req.body.assignee !== req.user._id.toString()
    ) {
      await createNotification({
        userId: req.body.assignee,
        message: `You were assigned to task "${task.title}"`,
        type: 'assignment',
        link: `/tasks/${task._id}`,
      });
    }

    res.status(200).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const project = await Project.findById(task.project);
    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isOwner && !isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Comment.deleteMany({ task: task._id });
    await Task.findByIdAndDelete(task._id);

    try {
      const io = getIO();
      io.to(`project:${task.project}`).emit('task:deleted', {
        _id: task._id,
        project: task.project,
      });
    } catch (e) {}

    res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
};

// @desc    Update task order (for drag-drop)
// @route   PATCH /api/tasks/:id/order
const updateTaskOrder = async (req, res, next) => {
  try {
    const { status, order } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const project = await Project.findById(task.project);
    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (!isOwner && !isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    task.status = status || task.status;
    task.order = order !== undefined ? order : task.order;
    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate('assignee', 'name email avatar')
      .populate('reporter', 'name email avatar');

    try {
      const io = getIO();
      const commentCount = await Comment.countDocuments({ task: task._id });
      io.to(`project:${task.project}`).emit('task:updated', {
        ...updatedTask.toObject(),
        commentCount,
      });
    } catch (e) {}

    res.status(200).json({ success: true, data: updatedTask });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  updateTaskOrder,
};
