import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, CheckCircle2, Clock, AlertTriangle, FolderKanban, ListTodo } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/api/dashboard');
        setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
        <div className="skeleton h-80 rounded-2xl" />
      </div>
    );
  }

  if (!data) return null;

  const stats = [
    { label: 'Total Tasks', value: data.totalTasks, icon: ListTodo, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { label: 'Completed', value: data.statusCounts.done, icon: CheckCircle2, color: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { label: 'Due Today', value: data.tasksDueToday, icon: Clock, color: 'from-amber-500 to-amber-600', bg: 'bg-amber-50 dark:bg-amber-500/10' },
    { label: 'Overdue', value: data.overdueTasks, icon: AlertTriangle, color: 'from-red-500 to-red-600', bg: 'bg-red-50 dark:bg-red-500/10' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-text-muted dark:text-text-muted-dark text-sm mt-1">Overview of your projects and tasks</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-muted dark:text-text-muted-dark">{stat.label}</p>
                <p className="text-3xl font-bold mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon size={24} className={`bg-gradient-to-r ${stat.color} bg-clip-text`} style={{ color: stat.color.includes('blue') ? '#3b82f6' : stat.color.includes('emerald') ? '#10b981' : stat.color.includes('amber') ? '#f59e0b' : '#ef4444' }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Velocity chart */}
        <div className="lg:col-span-2 bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-6">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 size={20} className="text-primary" />
            <h2 className="text-lg font-semibold">Sprint Velocity</h2>
          </div>
          {data.velocityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.velocityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="week" fontSize={12} stroke="#94a3b8" />
                <YAxis fontSize={12} stroke="#94a3b8" allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#f1f5f9',
                    fontSize: '13px',
                  }}
                />
                <Bar dataKey="completed" fill="#028090" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-text-muted dark:text-text-muted-dark">
              <p>Complete tasks to see your velocity chart</p>
            </div>
          )}
        </div>

        {/* Status breakdown */}
        <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-6">
          <h2 className="text-lg font-semibold mb-6">Task Status</h2>
          <div className="space-y-4">
            {[
              { label: 'To Do', count: data.statusCounts.todo, color: '#3b82f6', bg: 'bg-blue-100 dark:bg-blue-500/20' },
              { label: 'In Progress', count: data.statusCounts.inprogress, color: '#f59e0b', bg: 'bg-amber-100 dark:bg-amber-500/20' },
              { label: 'Done', count: data.statusCounts.done, color: '#10b981', bg: 'bg-emerald-100 dark:bg-emerald-500/20' },
            ].map((s) => (
              <div key={s.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium">{s.label}</span>
                  <span className="text-sm text-text-muted dark:text-text-muted-dark">{s.count}</span>
                </div>
                <div className="h-2.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{
                    width: data.totalTasks > 0 ? `${(s.count / data.totalTasks) * 100}%` : '0%',
                    backgroundColor: s.color
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Project count */}
          <div className="mt-6 pt-4 border-t border-border dark:border-border-dark">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderKanban size={18} className="text-primary" />
                <span className="text-sm font-medium">Active Projects</span>
              </div>
              <span className="text-2xl font-bold">{data.totalProjects}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-white dark:bg-surface-card-dark rounded-2xl border border-border dark:border-border-dark p-6">
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        {data.recentTasks.length === 0 ? (
          <p className="text-text-muted dark:text-text-muted-dark text-sm">No recent activity</p>
        ) : (
          <div className="space-y-3">
            {data.recentTasks.map((task) => (
              <button key={task._id} onClick={() => navigate(`/tasks/${task._id}`)}
                className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors text-left">
                <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  task.status === 'done' ? 'bg-emerald-500' : task.status === 'inprogress' ? 'bg-amber-500' : 'bg-blue-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{task.title}</p>
                  <p className="text-xs text-text-muted dark:text-text-muted-dark">{task.project?.name}</p>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  task.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
                  : task.priority === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                  : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                }`}>{task.priority}</span>
                <span className="text-xs text-text-muted dark:text-text-muted-dark shrink-0">
                  {new Date(task.updatedAt).toLocaleDateString()}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
