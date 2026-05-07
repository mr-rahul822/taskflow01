import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Plus, FolderKanban, Users, Calendar } from 'lucide-react';
import { fetchProjects, createProject } from '../store/slices/projectSlice';
import { setCreateProjectModal } from '../store/slices/uiSlice';
import toast from 'react-hot-toast';
import CreateProjectModal from '../components/CreateProjectModal';

export default function ProjectsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { projects, loading } = useSelector((s) => s.projects);
  const { createProjectModalOpen } = useSelector((s) => s.ui);

  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  const handleCreate = async (data) => {
    try {
      const result = await dispatch(createProject(data)).unwrap();
      toast.success('Project created!');
      dispatch(setCreateProjectModal(false));
      navigate(`/projects/${result._id}`);
    } catch (err) {
      toast.error(err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div className="skeleton h-8 w-48 rounded-lg" />
          <div className="skeleton h-10 w-36 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-44 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-text-muted dark:text-text-muted-dark text-sm mt-1">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => dispatch(setCreateProjectModal(true))} id="create-project-btn"
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all">
          <Plus size={18} /> New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-20">
          <FolderKanban size={48} className="mx-auto text-text-muted dark:text-text-muted-dark mb-4" />
          <h2 className="text-xl font-semibold mb-2">No projects yet</h2>
          <p className="text-text-muted dark:text-text-muted-dark mb-6">Create your first project to get started</p>
          <button onClick={() => dispatch(setCreateProjectModal(true))}
            className="px-6 py-2.5 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors">
            Create Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <button key={project._id} onClick={() => navigate(`/projects/${project._id}`)}
              className="text-left bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-6 hover:shadow-lg hover:border-primary/30 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FolderKanban size={20} className="text-white" />
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-1 group-hover:text-primary transition-colors">{project.name}</h3>
              <p className="text-sm text-text-muted dark:text-text-muted-dark line-clamp-2 mb-4">{project.description || 'No description'}</p>
              <div className="flex items-center gap-4 text-xs text-text-muted dark:text-text-muted-dark">
                <span className="flex items-center gap-1"><Users size={14} /> {project.members?.length || 0}</span>
                <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(project.createdAt).toLocaleDateString()}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {createProjectModalOpen && (
        <CreateProjectModal onClose={() => dispatch(setCreateProjectModal(false))} onCreate={handleCreate} />
      )}
    </div>
  );
}
