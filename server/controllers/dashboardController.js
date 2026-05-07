const Task = require('../models/Task');
const Project = require('../models/Project');

// @desc    Get dashboard stats
// @route   GET /api/dashboard
const getDashboard = async (req, res, next) => {
  try {
    // Get user's projects
    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id },
      ],
    });

    const projectIds = projects.map((p) => p._id);

    // Total tasks in user's projects
    const totalTasks = await Task.countDocuments({ project: { $in: projectIds } });

    // Tasks by status
    const tasksByStatus = await Task.aggregate([
      { $match: { project: { $in: projectIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const statusCounts = { todo: 0, inprogress: 0, done: 0 };
    tasksByStatus.forEach((s) => {
      statusCounts[s._id] = s.count;
    });

    // Today's boundaries
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // Tasks due today
    const tasksDueToday = await Task.countDocuments({
      project: { $in: projectIds },
      dueDate: { $gte: todayStart, $lte: todayEnd },
      status: { $ne: 'done' },
    });

    // Overdue tasks
    const overdueTasks = await Task.countDocuments({
      project: { $in: projectIds },
      dueDate: { $lt: todayStart },
      status: { $ne: 'done' },
    });

    // Tasks assigned to current user
    const myTasks = await Task.countDocuments({
      project: { $in: projectIds },
      assignee: req.user._id,
      status: { $ne: 'done' },
    });

    // Recent activity — last 10 updated tasks
    const recentTasks = await Task.find({ project: { $in: projectIds } })
      .populate('assignee', 'name avatar')
      .populate('project', 'name')
      .sort('-updatedAt')
      .limit(10);

    // Velocity: tasks completed per week (last 8 weeks)
    const eightWeeksAgo = new Date();
    eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);

    const velocity = await Task.aggregate([
      {
        $match: {
          project: { $in: projectIds },
          status: 'done',
          updatedAt: { $gte: eightWeeksAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $isoWeekYear: '$updatedAt' },
            week: { $isoWeek: '$updatedAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.week': 1 } },
    ]);

    const velocityData = velocity.map((v) => ({
      week: `W${v._id.week}`,
      year: v._id.year,
      completed: v.count,
    }));

    res.status(200).json({
      success: true,
      data: {
        totalTasks,
        statusCounts,
        tasksDueToday,
        overdueTasks,
        myTasks,
        recentTasks,
        velocityData,
        totalProjects: projects.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard };
