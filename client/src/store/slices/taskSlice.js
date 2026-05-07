import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchTasks = createAsyncThunk('tasks/fetchAll', async (projectId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/api/projects/${projectId}/tasks`);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch tasks');
  }
});

export const createTask = createAsyncThunk('tasks/create', async ({ projectId, taskData }, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/api/projects/${projectId}/tasks`, taskData);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create task');
  }
});

export const fetchTask = createAsyncThunk('tasks/fetchOne', async (taskId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/api/tasks/${taskId}`);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch task');
  }
});

export const updateTask = createAsyncThunk('tasks/update', async ({ taskId, taskData }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/api/tasks/${taskId}`, taskData);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update task');
  }
});

export const deleteTask = createAsyncThunk('tasks/delete', async (taskId, { rejectWithValue }) => {
  try {
    await api.delete(`/api/tasks/${taskId}`);
    return taskId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete task');
  }
});

export const updateTaskOrder = createAsyncThunk('tasks/updateOrder', async ({ taskId, status, order }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/api/tasks/${taskId}/order`, { status, order });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update task order');
  }
});

const taskSlice = createSlice({
  name: 'tasks',
  initialState: {
    tasks: [],
    currentTask: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentTask: (state) => { state.currentTask = null; },
    clearTaskError: (state) => { state.error = null; },
    setTasks: (state, action) => { state.tasks = action.payload; },
    addTaskRealtime: (state, action) => {
      const exists = state.tasks.find(t => t._id === action.payload._id);
      if (!exists) state.tasks.push(action.payload);
    },
    updateTaskRealtime: (state, action) => {
      const idx = state.tasks.findIndex(t => t._id === action.payload._id);
      if (idx !== -1) state.tasks[idx] = { ...state.tasks[idx], ...action.payload };
    },
    removeTaskRealtime: (state, action) => {
      state.tasks = state.tasks.filter(t => t._id !== action.payload._id);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => { state.loading = true; })
      .addCase(fetchTasks.fulfilled, (state, action) => { state.loading = false; state.tasks = action.payload; })
      .addCase(fetchTasks.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createTask.fulfilled, (state, action) => { state.tasks.push(action.payload); })
      .addCase(fetchTask.pending, (state) => { state.loading = true; })
      .addCase(fetchTask.fulfilled, (state, action) => { state.loading = false; state.currentTask = action.payload; })
      .addCase(fetchTask.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(updateTask.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex(t => t._id === action.payload._id);
        if (idx !== -1) state.tasks[idx] = { ...state.tasks[idx], ...action.payload };
        if (state.currentTask?._id === action.payload._id) {
          state.currentTask = { ...state.currentTask, ...action.payload };
        }
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter(t => t._id !== action.payload);
      })
  },
});

export const { clearCurrentTask, clearTaskError, setTasks, addTaskRealtime, updateTaskRealtime, removeTaskRealtime } = taskSlice.actions;
export default taskSlice.reducer;
