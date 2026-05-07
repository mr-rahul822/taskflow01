import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ArrowLeft, Send, Trash2, Calendar, User, Tag } from 'lucide-react';
import { fetchTask, updateTask, deleteTask } from '../store/slices/taskSlice';
import { joinTask, leaveTask, getSocket } from '../services/socket';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function TaskDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentTask, loading } = useSelector((s) => s.tasks);
  const { user } = useSelector((s) => s.auth);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [editing, setEditing] = useState(null);
  const [editValue, setEditValue] = useState('');

  useEffect(() => {
    dispatch(fetchTask(id));
    joinTask(id);

    const socket = getSocket();
    if (socket) {
      socket.on('comment:added', (comment) => {
        setComments((prev) => {
          if (prev.find(c => c._id === comment._id)) return prev;
          return [...prev, comment];
        });
      });
    }

    return () => {
      leaveTask(id);
      if (socket) socket.off('comment:added');
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (currentTask?.comments) setComments(currentTask.comments);
  }, [currentTask]);

  const handleUpdate = async (field, value) => {
    try {
      await dispatch(updateTask({ taskId: id, taskData: { [field]: value } })).unwrap();
      toast.success('Task updated');
      setEditing(null);
    } catch (err) {
      toast.error(err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const { data } = await api.post(`/api/tasks/${id}/comments`, { content: newComment });
      setComments((prev) => [...prev, data.data]);
      setNewComment('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/api/comments/${commentId}`);
      setComments((prev) => prev.filter(c => c._id !== commentId));
      toast.success('Comment deleted');
    } catch (err) {
      toast.error('Failed to delete comment');
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await dispatch(deleteTask(id)).unwrap();
      toast.success('Task deleted');
      navigate(-1);
    } catch (err) {
      toast.error(err);
    }
  };

  const getInitials = (name) => name ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '?';

  if (loading || !currentTask) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="skeleton h-8 w-32 rounded-lg" />
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back button */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-text-muted dark:text-text-muted-dark hover:text-text dark:hover:text-text-dark transition-colors mb-4">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title */}
          <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-6">
            {editing === 'title' ? (
              <div className="flex gap-2">
                <input autoFocus value={editValue} onChange={(e) => setEditValue(e.target.value)}
                  className="flex-1 text-xl font-bold bg-transparent border-b-2 border-primary outline-none" />
                <button onClick={() => handleUpdate('title', editValue)} className="px-3 py-1 bg-primary text-white rounded-lg text-sm">Save</button>
                <button onClick={() => setEditing(null)} className="px-3 py-1 border rounded-lg text-sm">Cancel</button>
              </div>
            ) : (
              <h1 className="text-xl font-bold cursor-pointer hover:text-primary transition-colors"
                onClick={() => { setEditing('title'); setEditValue(currentTask.title); }}>
                {currentTask.title}
              </h1>
            )}

            {/* Description */}
            <div className="mt-4">
              {editing === 'description' ? (
                <div className="space-y-2">
                  <textarea autoFocus value={editValue} onChange={(e) => setEditValue(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark resize-none h-24 outline-none focus:ring-2 focus:ring-primary" />
                  <div className="flex gap-2">
                    <button onClick={() => handleUpdate('description', editValue)} className="px-3 py-1 bg-primary text-white rounded-lg text-sm">Save</button>
                    <button onClick={() => setEditing(null)} className="px-3 py-1 border rounded-lg text-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <p className="text-text-muted dark:text-text-muted-dark cursor-pointer hover:text-text dark:hover:text-text-dark transition-colors whitespace-pre-wrap"
                  onClick={() => { setEditing('description'); setEditValue(currentTask.description || ''); }}>
                  {currentTask.description || 'Click to add a description...'}
                </p>
              )}
            </div>

            {/* Tags */}
            {currentTask.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-4">
                {currentTask.tags.map((tag) => (
                  <span key={tag} className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary dark:bg-primary/20 flex items-center gap-1">
                    <Tag size={10} /> {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Comments */}
          <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-6">
            <h2 className="font-semibold mb-4">Comments ({comments.length})</h2>

            <div className="space-y-4 mb-6">
              {comments.map((comment) => (
                <div key={comment._id} className="flex gap-3">
                  {comment.author?.avatar ? (
                    <img src={comment.author.avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-semibold shrink-0">
                      {getInitials(comment.author?.name)}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">{comment.author?.name}</span>
                      <span className="text-xs text-text-muted dark:text-text-muted-dark">
                        {new Date(comment.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-text-muted dark:text-text-muted-dark whitespace-pre-wrap">{comment.content}</p>
                    {comment.author?._id === user?._id && (
                      <button onClick={() => handleDeleteComment(comment._id)}
                        className="text-xs text-red-400 hover:text-red-600 mt-1 flex items-center gap-1">
                        <Trash2 size={12} /> Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {comments.length === 0 && <p className="text-sm text-text-muted dark:text-text-muted-dark">No comments yet</p>}
            </div>

            {/* Add comment */}
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input value={newComment} onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..." id="comment-input"
                className="flex-1 px-4 py-2.5 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark focus:ring-2 focus:ring-primary outline-none text-sm" />
              <button type="submit" id="comment-submit"
                className="p-2.5 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors">
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Status */}
          <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-text-muted dark:text-text-muted-dark">Status</label>
            <select value={currentTask.status} onChange={(e) => handleUpdate('status', e.target.value)}
              className="w-full mt-2 px-3 py-2 rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-sm focus:ring-2 focus:ring-primary outline-none" id="task-detail-status">
              <option value="todo">To Do</option>
              <option value="inprogress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          {/* Priority */}
          <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-text-muted dark:text-text-muted-dark">Priority</label>
            <select value={currentTask.priority} onChange={(e) => handleUpdate('priority', e.target.value)}
              className="w-full mt-2 px-3 py-2 rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-sm focus:ring-2 focus:ring-primary outline-none" id="task-detail-priority">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {/* Assignee & Reporter */}
          <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-4 space-y-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-text-muted dark:text-text-muted-dark flex items-center gap-1"><User size={12} /> Assignee</label>
              <p className="text-sm mt-1 font-medium">{currentTask.assignee?.name || 'Unassigned'}</p>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-text-muted dark:text-text-muted-dark">Reporter</label>
              <p className="text-sm mt-1 font-medium">{currentTask.reporter?.name || 'Unknown'}</p>
            </div>
          </div>

          {/* Due Date */}
          <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-text-muted dark:text-text-muted-dark flex items-center gap-1"><Calendar size={12} /> Due Date</label>
            <input type="date" value={currentTask.dueDate ? new Date(currentTask.dueDate).toISOString().split('T')[0] : ''}
              onChange={(e) => handleUpdate('dueDate', e.target.value || null)}
              className="w-full mt-2 px-3 py-2 rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-sm focus:ring-2 focus:ring-primary outline-none" id="task-detail-duedate" />
          </div>

          {/* Project */}
          <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-text-muted dark:text-text-muted-dark">Project</label>
            <p className="text-sm mt-1 font-medium">{currentTask.project?.name || ''}</p>
          </div>

          {/* Delete */}
          <button onClick={handleDeleteTask} id="delete-task-btn"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors text-sm font-medium">
            <Trash2 size={16} /> Delete Task
          </button>
        </div>
      </div>
    </div>
  );
}
