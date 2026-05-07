const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Project = require('../models/Project');
const createNotification = require('../utils/createNotification');
const { getIO } = require('../config/socket');

// @desc    Get comments for a task
// @route   GET /api/tasks/:id/comments
const getComments = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const comments = await Comment.find({ task: req.params.id })
      .populate('author', 'name email avatar')
      .sort('createdAt');

    res.status(200).json({ success: true, data: comments });
  } catch (err) {
    next(err);
  }
};

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
const addComment = async (req, res, next) => {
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

    const comment = await Comment.create({
      content: req.body.content,
      task: req.params.id,
      author: req.user._id,
    });

    const populated = await Comment.findById(comment._id).populate(
      'author',
      'name email avatar'
    );

    // Emit socket event
    try {
      const io = getIO();
      io.to(`task:${req.params.id}`).emit('comment:added', populated);
      // Also update task in project room (comment count changed)
      const commentCount = await Comment.countDocuments({ task: req.params.id });
      io.to(`project:${task.project}`).emit('task:updated', {
        _id: task._id,
        project: task.project,
        commentCount,
      });
    } catch (e) {}

    // Notify task assignee and reporter
    const notifyUsers = new Set();
    if (task.assignee && task.assignee.toString() !== req.user._id.toString()) {
      notifyUsers.add(task.assignee.toString());
    }
    if (task.reporter.toString() !== req.user._id.toString()) {
      notifyUsers.add(task.reporter.toString());
    }

    for (const userId of notifyUsers) {
      await createNotification({
        userId,
        message: `${req.user.name} commented on "${task.title}"`,
        type: 'comment',
        link: `/tasks/${task._id}`,
      });
    }

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the author can delete this comment',
      });
    }

    await Comment.findByIdAndDelete(comment._id);

    res.status(200).json({ success: true, message: 'Comment deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getComments, addComment, deleteComment };
