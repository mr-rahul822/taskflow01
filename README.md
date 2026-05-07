# TaskFlow — Team Project Management Platform

A production-ready, full-stack project management and productivity platform built with the MERN stack, featuring real-time collaboration via Socket.io, Kanban boards with drag-and-drop, and comprehensive task tracking.

![TaskFlow](https://img.shields.io/badge/TaskFlow-Production--Ready-028090?style=for-the-badge)

## Features

- **JWT Authentication** — Access + refresh tokens with httpOnly cookies
- **Project Management** — Create projects, manage members with role-based access (admin, manager, developer)
- **Kanban Board** — Drag-and-drop task management across To Do, In Progress, and Done columns
- **List View** — Toggle between board and table views for tasks
- **Real-time Updates** — Socket.io for live task updates, comments, and notifications
- **Task Management** — Full CRUD with priority levels, tags, due dates, and assignees
- **Comments** — Threaded comments on tasks with real-time delivery
- **Notifications** — Real-time bell notifications for assignments, comments, and deadlines
- **Dashboard** — Stats overview, sprint velocity chart, task status breakdown
- **Dark Mode** — Toggle with localStorage persistence
- **Responsive Design** — Mobile-first with Tailwind CSS
- **Profile Management** — Update name, avatar, and password

## Tech Stack

| Layer       | Technology                              |
|-------------|------------------------------------------|
| Frontend    | React.js, Vite, Tailwind CSS v4          |
| State       | Redux Toolkit                            |
| Backend     | Node.js, Express.js                      |
| Database    | MongoDB, Mongoose ODM                    |
| Real-time   | Socket.io                                |
| Auth        | JWT (access + refresh tokens), bcryptjs  |
| Charts      | Recharts                                 |
| Drag & Drop | @hello-pangea/dnd                        |
| Deployment  | Docker, docker-compose                   |

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Using npm

```bash
# Clone the repo
git clone <your-repo-url>
cd TaskFlow

# Setup server
cd server
cp ../.env.example .env  # Edit with your values
npm install
npm run dev

# Setup client (new terminal)
cd client
npm install
npm run dev
```

The client runs on `http://localhost:3000` and the server on `http://localhost:5000`.

### Using Docker

```bash
# From the root directory
docker-compose up --build
```

This starts MongoDB, the API server, and the React client. Access at `http://localhost`.

### Seed Demo Data

```bash
cd server
npm run seed
```

**Demo Accounts:**
| Role      | Email                  | Password       |
|-----------|------------------------|----------------|
| Admin     | admin@taskflow.com     | Password123!   |
| Manager   | manager@taskflow.com   | Password123!   |
| Developer | dev@taskflow.com       | Password123!   |

## Environment Variables

| Variable               | Description                              | Default                      |
|------------------------|------------------------------------------|------------------------------|
| `PORT`                 | Server port                              | 5000                         |
| `NODE_ENV`             | Environment                              | development                  |
| `CLIENT_URL`           | Frontend URL (CORS)                      | http://localhost:3000         |
| `MONGODB_URI`          | MongoDB connection string                | mongodb://localhost:27017/taskflow |
| `JWT_SECRET`           | JWT signing secret                       | —                            |
| `JWT_EXPIRE`           | Access token expiration                  | 15m                          |
| `REFRESH_TOKEN_SECRET` | Refresh token secret                     | —                            |
| `REFRESH_TOKEN_EXPIRE` | Refresh token expiration                 | 7d                           |
| `CLOUDINARY_URL`       | (Optional) Cloudinary for avatar uploads | —                            |

## API Endpoints

### Auth
| Method | Endpoint            | Description          |
|--------|---------------------|----------------------|
| POST   | /api/auth/register  | Register user        |
| POST   | /api/auth/login     | Login, return JWT    |
| POST   | /api/auth/logout    | Invalidate token     |
| GET    | /api/auth/me        | Get current user     |
| POST   | /api/auth/refresh   | Refresh access token |

### Users
| Method | Endpoint                 | Description             |
|--------|--------------------------|-------------------------|
| GET    | /api/users               | List all users (admin)  |
| GET    | /api/users/:id           | Get user profile        |
| PUT    | /api/users/:id           | Update profile          |
| PUT    | /api/users/:id/password  | Change password         |

### Projects
| Method | Endpoint                          | Description       |
|--------|-----------------------------------|-------------------|
| GET    | /api/projects                     | Get user projects  |
| POST   | /api/projects                     | Create project     |
| GET    | /api/projects/:id                 | Get project detail |
| PUT    | /api/projects/:id                 | Update project     |
| DELETE | /api/projects/:id                 | Delete project     |
| POST   | /api/projects/:id/members         | Add member         |
| DELETE | /api/projects/:id/members/:uid    | Remove member      |

### Tasks
| Method | Endpoint                    | Description           |
|--------|-----------------------------|-----------------------|
| GET    | /api/projects/:id/tasks     | Get project tasks     |
| POST   | /api/projects/:id/tasks     | Create task           |
| GET    | /api/tasks/:id              | Get task + comments   |
| PUT    | /api/tasks/:id              | Update task           |
| DELETE | /api/tasks/:id              | Delete task           |
| PATCH  | /api/tasks/:id/order        | Update drag-drop order|

### Comments
| Method | Endpoint                    | Description        |
|--------|-----------------------------|--------------------|
| GET    | /api/tasks/:id/comments     | Get task comments  |
| POST   | /api/tasks/:id/comments     | Add comment        |
| DELETE | /api/comments/:id           | Delete comment     |

### Notifications
| Method | Endpoint                         | Description       |
|--------|----------------------------------|--------------------|
| GET    | /api/notifications               | Get notifications  |
| PATCH  | /api/notifications/:id/read      | Mark as read       |
| PATCH  | /api/notifications/read-all      | Mark all as read   |

### Dashboard
| Method | Endpoint        | Description       |
|--------|-----------------|--------------------|
| GET    | /api/dashboard  | Get dashboard stats|

## Deployment (Render + Vercel + MongoDB Atlas)

### Step 1: MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user and whitelist `0.0.0.0/0` (allow all IPs for Render)
3. Copy the connection string — you'll need it for Render

### Step 2: Deploy Backend on Render
1. Push your code to GitHub
2. Go to [render.com](https://render.com) → **New → Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Name**: `taskflow-server`
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Add **Environment Variables**:

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | `mongodb+srv://...` (your Atlas URI) |
| `JWT_SECRET` | (generate a strong random string) |
| `REFRESH_TOKEN_SECRET` | (generate a different strong random string) |
| `JWT_EXPIRE` | `15m` |
| `REFRESH_TOKEN_EXPIRE` | `7d` |
| `CLIENT_URL` | `https://your-app.vercel.app` (add after Vercel deploy) |

6. Click **Create Web Service** — note the URL (e.g. `https://taskflow-server.onrender.com`)

### Step 3: Seed Data on Render
After the backend deploys, run the seed script via Render Shell:
```bash
cd server && node seed.js
```

### Step 4: Deploy Frontend on Vercel
1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add **Environment Variable**:

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://taskflow-server.onrender.com` (your Render URL, NO trailing slash) |

5. Click **Deploy**

### Step 5: Update Render CLIENT_URL
After Vercel deploys, go back to Render and update:
```
CLIENT_URL=https://your-app.vercel.app
```
You can add multiple origins comma-separated:
```
CLIENT_URL=https://your-app.vercel.app,https://your-app-git-main-user.vercel.app
```
Any `*.vercel.app` preview URL is also automatically allowed.

## License

MIT

