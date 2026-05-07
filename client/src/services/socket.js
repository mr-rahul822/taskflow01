import { io } from 'socket.io-client';

let socket = null;

const SOCKET_URL = import.meta.env.VITE_API_URL || '';

export const connectSocket = (token) => {
  if (socket?.connected) return socket;

  socket = io(SOCKET_URL || window.location.origin, {
    auth: { token },
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);
  });

  socket.on('connect_error', (err) => {
    console.error('Socket connection error:', err.message);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;

export const joinProject = (projectId) => {
  if (socket) socket.emit('join:project', projectId);
};

export const leaveProject = (projectId) => {
  if (socket) socket.emit('leave:project', projectId);
};

export const joinTask = (taskId) => {
  if (socket) socket.emit('join:task', taskId);
};

export const leaveTask = (taskId) => {
  if (socket) socket.emit('leave:task', taskId);
};
