import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, Settings, Users, List, LayoutGrid, Trash2 } from 'lucide-react';
import { fetchProject, deleteProject } from '../store/slices/projectSlice';
import { fetchTasks, updateTaskOrder, addTaskRealtime, updateTaskRealtime, removeTaskRealtime, setTasks } from '../store/slices/taskSlice';
import { setCreateTaskModal } from '../store/slices/uiSlice';
import { joinProject, leaveProject, getSocket } from '../services/socket';
import TaskCard from '../components/TaskCard';
import CreateTaskModal from '../components/CreateTaskModal';
import ProjectMembersPanel from '../components/ProjectMembersPanel';
import toast from 'react-hot-toast';

const COLUMNS = [
  { id: 'todo', title: 'To Do', color: '#3b82f6', bg: 'bg-blue-50 dark:bg-blue-500/10' },
  { id: 'inprogress', title: 'In Progress', color: '#f59e0b', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  { id: 'done', title: 'Done', color: '#10b981', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
];

export default function ProjectBoardPage({ listView = false }) {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentProject } = useSelector((s) => s.projects);
  const { tasks, loading } = useSelector((s) => s.tasks);
  const { createTaskModalOpen } = useSelector((s) => s.ui);
  const { user } = useSelector((s) => s.auth);
  const [showMembers, setShowMembers] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    dispatch(fetchProject(id));
    dispatch(fetchTasks(id));
    joinProject(id);

    const socket = getSocket();
    if (socket) {
      socket.on('task:created', (task) => dispatch(addTaskRealtime(task)));
      socket.on('task:updated', (task) => dispatch(updateTaskRealtime(task)));
      socket.on('task:deleted', (task) => dispatch(removeTaskRealtime(task)));
    }

    return () => {
      leaveProject(id);
      if (socket) {
        socket.off('task:created');
        socket.off('task:updated');
        socket.off('task:deleted');
      }
    };
  }, [id, dispatch]);

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newStatus = destination.droppableId;
    const newOrder = destination.index;

    // Optimistic update
    const updated = tasks.map((t) => {
      if (t._id === draggableId) return { ...t, status: newStatus, order: newOrder };
      return t;
    });
    dispatch(setTasks(updated));

    dispatch(updateTaskOrder({ taskId: draggableId, status: newStatus, order: newOrder }));
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('Are you sure you want to delete this project and all its tasks?')) return;
    try {
      await dispatch(deleteProject(id)).unwrap();
      toast.success('Project deleted');
      navigate('/projects');
    } catch (err) {
      toast.error(err);
    }
  };

  const isOwner = currentProject?.owner?._id === user?._id;

  const getColumnTasks = (status) => tasks.filter((t) => t.status === status).sort((a, b) => a.order - b.order);

  if (loading && !currentProject) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-64 rounded-lg" />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-96 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col max-w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 shrink-0">
        <div>
          <h1 className="text-2xl font-bold">{currentProject?.name || 'Project'}</h1>
          {currentProject?.description && (
            <p className="text-sm text-text-muted dark:text-text-muted-dark mt-1">{currentProject.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Link to={listView ? `/projects/${id}` : `/projects/${id}/list`}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border dark:border-border-dark hover:bg-surface-hover dark:hover:bg-surface-hover-dark text-sm transition-colors">
            {listView ? <LayoutGrid size={16} /> : <List size={16} />}
            {listView ? 'Board' : 'List'}
          </Link>
          <button onClick={() => setShowMembers(!showMembers)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border dark:border-border-dark hover:bg-surface-hover dark:hover:bg-surface-hover-dark text-sm transition-colors" id="show-members-btn">
            <Users size={16} /> Members ({currentProject?.members?.length || 0})
          </button>
          {isOwner && (
            <button onClick={handleDeleteProject} className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 text-sm transition-colors" id="delete-project-btn">
              <Trash2 size={16} />
            </button>
          )}
          <button onClick={() => dispatch(setCreateTaskModal(true))} id="create-task-btn"
            className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark text-sm font-medium transition-colors">
            <Plus size={16} /> Add Task
          </button>
        </div>
      </div>

      {/* Members panel */}
      {showMembers && currentProject && <ProjectMembersPanel project={currentProject} onClose={() => setShowMembers(false)} />}

      {/* Board or List view */}
      {listView ? (
        <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border dark:border-border-dark text-left text-sm text-text-muted dark:text-text-muted-dark">
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell">Assignee</th>
                <th className="px-4 py-3 font-medium hidden lg:table-cell">Due Date</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id} onClick={() => navigate(`/tasks/${task._id}`)}
                  className="border-b border-border/50 dark:border-border-dark/50 hover:bg-surface-hover dark:hover:bg-surface-hover-dark cursor-pointer transition-colors">
                  <td className="px-4 py-3 text-sm font-medium">{task.title}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      task.status === 'done' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                      : task.status === 'inprogress' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                      : 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
                    }`}>
                      {task.status === 'inprogress' ? 'In Progress' : task.status === 'todo' ? 'To Do' : 'Done'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      task.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
                      : task.priority === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                    }`}>{task.priority}</span>
                  </td>
                  <td className="px-4 py-3 text-sm hidden md:table-cell">{task.assignee?.name || '—'}</td>
                  <td className="px-4 py-3 text-sm hidden lg:table-cell text-text-muted dark:text-text-muted-dark">
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tasks.length === 0 && (
            <p className="text-center py-8 text-text-muted dark:text-text-muted-dark">No tasks yet</p>
          )}
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 min-h-0">
            {COLUMNS.map((col) => {
              const colTasks = getColumnTasks(col.id);
              return (
                <div key={col.id} className="flex flex-col min-h-[200px]">
                  {/* Column header */}
                  <div className={`flex items-center justify-between px-4 py-3 rounded-t-2xl ${col.bg}`}>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: col.color }} />
                      <h3 className="font-semibold text-sm">{col.title}</h3>
                      <span className="text-xs bg-white/60 dark:bg-black/20 px-2 py-0.5 rounded-full font-medium">{colTasks.length}</span>
                    </div>
                  </div>

                  {/* Droppable area */}
                  <Droppable droppableId={col.id}>
                    {(provided, snapshot) => (
                      <div ref={provided.innerRef} {...provided.droppableProps}
                        className={`flex-1 p-2 space-y-2 rounded-b-2xl border border-t-0 border-border dark:border-border-dark overflow-y-auto transition-colors ${
                          snapshot.isDraggingOver ? 'bg-primary/5 dark:bg-primary/10' : 'bg-white dark:bg-surface-card-dark'
                        }`}>
                        {colTasks.map((task, index) => (
                          <Draggable key={task._id} draggableId={task._id} index={index}>
                            {(provided, snapshot) => (
                              <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}
                                className={snapshot.isDragging ? 'task-card-dragging' : ''}>
                                <TaskCard task={task} onClick={() => navigate(`/tasks/${task._id}`)} />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}

      {createTaskModalOpen && (
        <CreateTaskModal projectId={id} members={currentProject?.members || []} onClose={() => dispatch(setCreateTaskModal(false))} />
      )}
    </div>
  );
}
