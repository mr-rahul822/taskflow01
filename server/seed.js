const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');
const Comment = require('./models/Comment');
const Notification = require('./models/Notification');

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    await Comment.deleteMany({});
    await Notification.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@taskflow.com',
      password: 'Password123!',
      role: 'admin',
      avatar: '',
    });

    const manager = await User.create({
      name: 'Manager User',
      email: 'manager@taskflow.com',
      password: 'Password123!',
      role: 'member',
      avatar: '',
    });

    const developer = await User.create({
      name: 'Developer User',
      email: 'dev@taskflow.com',
      password: 'Password123!',
      role: 'member',
      avatar: '',
    });

    console.log('Created 3 users');

    // Create projects
    const project1 = await Project.create({
      name: 'TaskFlow Platform',
      description: 'Main product development for the TaskFlow project management tool',
      owner: admin._id,
      members: [
        { user: admin._id, role: 'admin' },
        { user: manager._id, role: 'manager' },
        { user: developer._id, role: 'developer' },
      ],
    });

    const project2 = await Project.create({
      name: 'Marketing Website',
      description: 'Landing page and marketing site for TaskFlow',
      owner: manager._id,
      members: [
        { user: manager._id, role: 'admin' },
        { user: developer._id, role: 'developer' },
      ],
    });

    console.log('Created 2 projects');

    // Create tasks
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 86400000);
    const nextWeek = new Date(now.getTime() + 7 * 86400000);
    const yesterday = new Date(now.getTime() - 86400000);
    const lastWeek = new Date(now.getTime() - 7 * 86400000);

    const tasks = await Task.insertMany([
      {
        title: 'Set up CI/CD pipeline',
        description: 'Configure GitHub Actions for automated testing and deployment',
        status: 'done',
        priority: 'high',
        project: project1._id,
        assignee: developer._id,
        reporter: admin._id,
        dueDate: yesterday,
        tags: ['devops', 'automation'],
        order: 0,
        updatedAt: lastWeek,
      },
      {
        title: 'Design database schema',
        description: 'Create MongoDB schemas for all entities including User, Project, Task, Comment',
        status: 'done',
        priority: 'high',
        project: project1._id,
        assignee: admin._id,
        reporter: admin._id,
        dueDate: yesterday,
        tags: ['backend', 'database'],
        order: 1,
        updatedAt: lastWeek,
      },
      {
        title: 'Implement JWT authentication',
        description: 'Set up JWT auth with access and refresh tokens, httpOnly cookies',
        status: 'done',
        priority: 'high',
        project: project1._id,
        assignee: developer._id,
        reporter: manager._id,
        dueDate: yesterday,
        tags: ['backend', 'security'],
        order: 2,
        updatedAt: new Date(now.getTime() - 3 * 86400000),
      },
      {
        title: 'Build Kanban board UI',
        description: 'Create drag-and-drop Kanban board with three columns: Todo, In Progress, Done',
        status: 'inprogress',
        priority: 'high',
        project: project1._id,
        assignee: developer._id,
        reporter: manager._id,
        dueDate: tomorrow,
        tags: ['frontend', 'ui'],
        order: 0,
      },
      {
        title: 'Add real-time notifications',
        description: 'Implement Socket.io for real-time task updates and notification bell',
        status: 'inprogress',
        priority: 'medium',
        project: project1._id,
        assignee: developer._id,
        reporter: admin._id,
        dueDate: nextWeek,
        tags: ['fullstack', 'real-time'],
        order: 1,
      },
      {
        title: 'Write API documentation',
        description: 'Document all REST API endpoints with request/response examples',
        status: 'todo',
        priority: 'medium',
        project: project1._id,
        assignee: manager._id,
        reporter: admin._id,
        dueDate: nextWeek,
        tags: ['docs'],
        order: 0,
      },
      {
        title: 'Implement dark mode',
        description: 'Add dark mode toggle with localStorage persistence',
        status: 'todo',
        priority: 'low',
        project: project1._id,
        assignee: developer._id,
        reporter: manager._id,
        dueDate: nextWeek,
        tags: ['frontend', 'ui'],
        order: 1,
      },
      {
        title: 'Design hero section',
        description: 'Create an eye-catching hero section with animations for the landing page',
        status: 'inprogress',
        priority: 'high',
        project: project2._id,
        assignee: developer._id,
        reporter: manager._id,
        dueDate: tomorrow,
        tags: ['design', 'frontend'],
        order: 0,
      },
      {
        title: 'Write SEO content',
        description: 'Create optimized copy for all landing page sections',
        status: 'todo',
        priority: 'medium',
        project: project2._id,
        assignee: manager._id,
        reporter: manager._id,
        dueDate: nextWeek,
        tags: ['content', 'seo'],
        order: 0,
      },
      {
        title: 'Set up analytics tracking',
        description: 'Integrate Google Analytics and event tracking for conversion funnel',
        status: 'todo',
        priority: 'low',
        project: project2._id,
        assignee: developer._id,
        reporter: manager._id,
        dueDate: nextWeek,
        tags: ['analytics'],
        order: 1,
      },
    ]);

    console.log('Created 10 tasks');

    // Create some comments
    await Comment.insertMany([
      {
        content: 'Pipeline is set up with GitHub Actions. Running tests on every PR now.',
        task: tasks[0]._id,
        author: developer._id,
      },
      {
        content: 'Great work! Can we add deployment to staging on merge to main?',
        task: tasks[0]._id,
        author: admin._id,
      },
      {
        content: 'Schema looks solid. I would suggest adding indexes on frequently queried fields.',
        task: tasks[1]._id,
        author: manager._id,
      },
      {
        content: 'Started working on the drag-and-drop. Using @hello-pangea/dnd for this.',
        task: tasks[3]._id,
        author: developer._id,
      },
    ]);

    console.log('Created comments');
    console.log('\n✅ Seed completed successfully!');
    console.log('\nDemo Accounts:');
    console.log('  Admin:     admin@taskflow.com / Password123!');
    console.log('  Manager:   manager@taskflow.com / Password123!');
    console.log('  Developer: dev@taskflow.com / Password123!');

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
