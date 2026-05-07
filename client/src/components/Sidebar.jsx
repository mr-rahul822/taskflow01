import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, CheckSquare, ChevronLeft, Plus } from 'lucide-react';
import { fetchProjects } from '../store/slices/projectSlice';
import { setCreateProjectModal, setSidebarOpen } from '../store/slices/uiSlice';

export default function Sidebar() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { sidebarOpen } = useSelector((s) => s.ui);
  const { projects } = useSelector((s) => s.projects);

  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  // Close sidebar on mobile when navigating
  useEffect(() => {
    if (window.innerWidth < 768) dispatch(setSidebarOpen(false));
  }, [location, dispatch]);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-light'
        : 'text-text-muted dark:text-text-muted-dark hover:bg-surface-hover dark:hover:bg-surface-hover-dark hover:text-text dark:hover:text-text-dark'
    }`;

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={() => dispatch(setSidebarOpen(false))} />
      )}

      <aside className={`fixed top-0 left-0 h-full bg-white dark:bg-surface-card-dark border-r border-border dark:border-border-dark z-50 transition-all duration-300 flex flex-col
        ${sidebarOpen ? 'w-64 translate-x-0' : 'w-16 -translate-x-full md:translate-x-0'}`}>

        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border dark:border-border-dark shrink-0">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <CheckSquare size={18} className="text-white" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">TaskFlow</span>
            </div>
          )}
          {!sidebarOpen && (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto">
              <CheckSquare size={18} className="text-white" />
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <NavLink to="/dashboard" className={linkClass} id="nav-dashboard">
            <LayoutDashboard size={20} />
            {sidebarOpen && <span>Dashboard</span>}
          </NavLink>
          <NavLink to="/projects" end className={linkClass} id="nav-projects">
            <FolderKanban size={20} />
            {sidebarOpen && <span>Projects</span>}
          </NavLink>

          {sidebarOpen && (
            <div className="pt-4">
              <div className="flex items-center justify-between px-3 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted dark:text-text-muted-dark">Projects</span>
                <button onClick={() => dispatch(setCreateProjectModal(true))} className="p-1 rounded hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors" id="sidebar-add-project">
                  <Plus size={14} />
                </button>
              </div>
              {projects.map((project) => (
                <NavLink key={project._id} to={`/projects/${project._id}`}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors truncate ${
                      isActive
                        ? 'bg-primary/10 text-primary dark:bg-primary/20'
                        : 'text-text-muted dark:text-text-muted-dark hover:bg-surface-hover dark:hover:bg-surface-hover-dark'
                    }`
                  }>
                  <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  <span className="truncate">{project.name}</span>
                </NavLink>
              ))}
            </div>
          )}
        </nav>
      </aside>
    </>
  );
}
