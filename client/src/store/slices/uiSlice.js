import { createSlice } from '@reduxjs/toolkit';

const getInitialDarkMode = () => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('darkMode');
    if (stored !== null) return stored === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    darkMode: getInitialDarkMode(),
    createTaskModalOpen: false,
    createProjectModalOpen: false,
  },
  reducers: {
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    setSidebarOpen: (state, action) => { state.sidebarOpen = action.payload; },
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
    },
    setCreateTaskModal: (state, action) => { state.createTaskModalOpen = action.payload; },
    setCreateProjectModal: (state, action) => { state.createProjectModalOpen = action.payload; },
  },
});

export const { toggleSidebar, setSidebarOpen, toggleDarkMode, setCreateTaskModal, setCreateProjectModal } = uiSlice.actions;
export default uiSlice.reducer;
