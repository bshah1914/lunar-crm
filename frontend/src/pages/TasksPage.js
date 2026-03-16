import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HiPlus,
  HiCheckCircle,
  HiPencilSquare,
  HiTrash,
  HiExclamationTriangle,
  HiCalendarDays,
  HiClock,
  HiClipboardDocumentList,
  HiArrowPath,
  HiCheckBadge,
  HiExclamationCircle,
  HiUserCircle,
  HiLink,
  HiFunnel,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { getTasks, createTask, updateTask, deleteTask } from '../services/tasks';
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants';
import Modal from '../components/common/Modal';
import TaskForm from '../components/tasks/TaskForm';

const PRIORITY_COLORS = {
  urgent: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' },
  high: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500' },
  medium: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200', dot: 'bg-yellow-500' },
  low: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' },
};

const STATUS_COLORS = {
  pending: { bg: 'bg-gray-100', text: 'text-gray-700' },
  in_progress: { bg: 'bg-blue-100', text: 'text-blue-700' },
  completed: { bg: 'bg-green-100', text: 'text-green-700' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-700' },
};

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

const formatDate = (dateStr) => {
  if (!dateStr) return 'No due date';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const isOverdue = (dateStr, status) => {
  if (!dateStr || status === 'completed' || status === 'cancelled') return false;
  return new Date(dateStr) < new Date();
};

const TasksPage = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  const { data: tasks = [], isLoading, isError } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => getTasks(),
  });

  const allTasks = useMemo(() => {
    return Array.isArray(tasks) ? tasks : tasks?.items || tasks?.data || [];
  }, [tasks]);

  const taskList = useMemo(() => {
    return allTasks.filter((task) => {
      if (activeTab !== 'all' && task.status !== activeTab) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (dateFilter === 'today') {
        const today = new Date().toDateString();
        return task.due_date && new Date(task.due_date).toDateString() === today;
      }
      if (dateFilter === 'week') {
        const now = new Date();
        const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        return task.due_date && new Date(task.due_date) <= weekFromNow && new Date(task.due_date) >= now;
      }
      if (dateFilter === 'overdue') {
        return isOverdue(task.due_date, task.status);
      }
      return true;
    });
  }, [allTasks, activeTab, priorityFilter, dateFilter]);

  // Stats
  const stats = useMemo(() => {
    const total = allTasks.length;
    const pending = allTasks.filter((t) => t.status === 'pending').length;
    const inProgress = allTasks.filter((t) => t.status === 'in_progress').length;
    const completed = allTasks.filter((t) => t.status === 'completed').length;
    const overdue = allTasks.filter((t) => isOverdue(t.due_date, t.status)).length;
    return { total, pending, inProgress, completed, overdue };
  }, [allTasks]);

  const statusCounts = useMemo(() => {
    return {
      all: allTasks.length,
      pending: allTasks.filter((t) => t.status === 'pending').length,
      in_progress: allTasks.filter((t) => t.status === 'in_progress').length,
      completed: allTasks.filter((t) => t.status === 'completed').length,
    };
  }, [allTasks]);

  const createMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setShowModal(false);
      toast.success('Task created successfully');
    },
    onError: () => toast.error('Failed to create task'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setEditingTask(null);
      setShowModal(false);
      toast.success('Task updated successfully');
    },
    onError: () => toast.error('Failed to update task'),
  });

  const completeMutation = useMutation({
    mutationFn: ({ id, data }) => updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task status updated');
    },
    onError: () => toast.error('Failed to update task status'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task deleted');
    },
    onError: () => toast.error('Failed to delete task'),
  });

  const handleToggleComplete = (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    completeMutation.mutate({ id: task.id, data: { status: newStatus } });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading tasks...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-2">Failed to load tasks.</p>
          <p className="text-gray-400 text-sm">Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Task Manager</h1>
            <p className="text-blue-100 text-sm mt-1">
              {stats.total} total task{stats.total !== 1 ? 's' : ''} across all projects
            </p>
          </div>
          <button
            onClick={() => {
              setEditingTask(null);
              setShowModal(true);
            }}
            className="inline-flex items-center px-5 py-2.5 bg-white/20 backdrop-blur-sm text-white text-sm font-semibold rounded-xl hover:bg-white/30 transition-all border border-white/25 shadow-sm"
          >
            <HiPlus className="w-4 h-4 mr-2" />
            Add Task
          </button>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <HiClipboardDocumentList className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-gray-500">Total Tasks</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center">
              <HiClock className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
              <p className="text-xs text-gray-500">Pending</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <HiArrowPath className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.inProgress}</p>
              <p className="text-xs text-gray-500">In Progress</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
              <HiCheckBadge className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
              <p className="text-xs text-gray-500">Completed</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
              <HiExclamationCircle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
              <p className="text-xs text-gray-500">Overdue</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Status Tab Pills */}
          <div className="flex bg-gray-100 rounded-xl p-1 flex-wrap">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                  activeTab === tab.value
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
                <span
                  className={`ml-1.5 inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-xs ${
                    activeTab === tab.value
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {statusCounts[tab.value]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {/* Priority Dropdown */}
            <div className="relative">
              <div className="flex items-center">
                <HiFunnel className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none" />
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white cursor-pointer"
                >
                  <option value="all">All Priorities</option>
                  {TASK_PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date Filter */}
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white cursor-pointer"
            >
              <option value="all">All Dates</option>
              <option value="today">Due Today</option>
              <option value="week">This Week</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task Cards */}
      {taskList.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <HiClipboardDocumentList className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No tasks found</p>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your filters or create a new task</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {taskList.map((task) => {
            const overdue = isOverdue(task.due_date, task.status);
            const isCompleted = task.status === 'completed';
            const priorityColor = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium;
            const statusColor = STATUS_COLORS[task.status] || STATUS_COLORS.pending;
            const hasRelatedEntity = task.lead_id || task.customer_id || task.deal_id;

            return (
              <div
                key={task.id}
                className={`group bg-white rounded-xl border transition-all duration-200 hover:shadow-lg hover:-translate-y-1 ${
                  overdue
                    ? 'border-red-200 shadow-red-100/50'
                    : isCompleted
                    ? 'border-gray-100 opacity-80'
                    : 'border-gray-200'
                }`}
              >
                <div className="p-5">
                  {/* Top row: checkbox + title + priority badge */}
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => handleToggleComplete(task)}
                      className="flex-shrink-0 mt-0.5"
                    >
                      <HiCheckCircle
                        className={`w-6 h-6 transition-colors ${
                          isCompleted
                            ? 'text-green-500'
                            : 'text-gray-300 hover:text-green-400'
                        }`}
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          className={`text-sm font-semibold leading-snug ${
                            isCompleted
                              ? 'text-gray-400 line-through'
                              : 'text-gray-900'
                          }`}
                        >
                          {task.title}
                        </h3>
                        <span
                          className={`flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${priorityColor.bg} ${priorityColor.text}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${priorityColor.dot}`}></span>
                          {task.priority?.charAt(0).toUpperCase() + task.priority?.slice(1)}
                        </span>
                      </div>
                      {task.description && (
                        <p
                          className={`text-xs mt-1.5 line-clamp-2 ${
                            isCompleted ? 'text-gray-300' : 'text-gray-500'
                          }`}
                        >
                          {task.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Meta row: due date, status badge, avatar */}
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-3">
                      {/* Due date */}
                      <div
                        className={`flex items-center text-xs ${
                          overdue ? 'text-red-600 font-semibold' : isCompleted ? 'text-gray-300' : 'text-gray-500'
                        }`}
                      >
                        {overdue ? (
                          <HiExclamationTriangle className="w-3.5 h-3.5 mr-1 text-red-500" />
                        ) : (
                          <HiCalendarDays className="w-3.5 h-3.5 mr-1" />
                        )}
                        {formatDate(task.due_date)}
                      </div>

                      {/* Status badge */}
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColor.bg} ${statusColor.text}`}
                      >
                        {task.status?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                      </span>
                    </div>

                    {/* Assigned user avatar */}
                    {task.assigned_to && (
                      <div className="flex items-center gap-1.5" title={`Assigned to #${task.assigned_to}`}>
                        <HiUserCircle className="w-6 h-6 text-gray-300" />
                      </div>
                    )}
                  </div>

                  {/* Related entity link */}
                  {hasRelatedEntity && (
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {task.lead_id && (
                        <span className="inline-flex items-center text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                          <HiLink className="w-3 h-3 mr-1" />
                          Lead #{task.lead_id}
                        </span>
                      )}
                      {task.customer_id && (
                        <span className="inline-flex items-center text-xs text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md">
                          <HiLink className="w-3 h-3 mr-1" />
                          Customer #{task.customer_id}
                        </span>
                      )}
                      {task.deal_id && (
                        <span className="inline-flex items-center text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                          <HiLink className="w-3 h-3 mr-1" />
                          Deal #{task.deal_id}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Action buttons on hover */}
                  <div className="flex items-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={() => {
                        setEditingTask(task);
                        setShowModal(true);
                      }}
                      className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      <HiPencilSquare className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm('Delete this task?')) {
                          deleteMutation.mutate(task.id);
                        }
                      }}
                      className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <HiTrash className="w-3.5 h-3.5 mr-1" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingTask(null);
        }}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
        size="lg"
      >
        <TaskForm
          task={editingTask}
          onSubmit={(data) => {
            if (editingTask) {
              updateMutation.mutate({ id: editingTask.id, data });
            } else {
              createMutation.mutate(data);
            }
          }}
          onCancel={() => {
            setShowModal(false);
            setEditingTask(null);
          }}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>
    </div>
  );
};

export default TasksPage;
