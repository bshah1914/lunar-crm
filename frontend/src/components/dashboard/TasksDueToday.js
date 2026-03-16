import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HiOutlineCheckCircle,
  HiCheckCircle,
  HiOutlineClock,
} from 'react-icons/hi2';
import { getMyTodayTasks, updateTask } from '../../services/tasks';

const priorityDots = {
  urgent: 'bg-red-500',
  high: 'bg-orange-500',
  medium: 'bg-yellow-400',
  low: 'bg-green-500',
};

const formatTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const LoadingSkeleton = () => (
  <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
    <div className="flex items-center justify-between mb-6">
      <div>
        <div className="h-5 w-28 bg-gray-200 rounded-lg animate-pulse" />
        <div className="h-3 w-40 bg-gray-100 rounded-lg animate-pulse mt-2" />
      </div>
      <div className="h-6 w-8 bg-gray-100 rounded-full animate-pulse" />
    </div>
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
          <div className="w-5 h-5 bg-gray-200 rounded-full animate-pulse" />
          <div className="flex-1">
            <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="h-3 w-3 bg-gray-200 rounded-full animate-pulse" />
          <div className="h-3 w-12 bg-gray-100 rounded animate-pulse" />
        </div>
      ))}
    </div>
  </div>
);

const TasksDueToday = () => {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['tasksDueToday'],
    queryFn: getMyTodayTasks,
  });

  const completeMutation = useMutation({
    mutationFn: ({ id }) => updateTask(id, { status: 'completed' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasksDueToday'] });
    },
  });

  const handleToggleComplete = (task) => {
    if (task.status !== 'completed') {
      completeMutation.mutate({ id: task.id });
    }
  };

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (isError) {
    return (
      <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Today's Tasks</h3>
            <p className="text-sm text-gray-500 mt-0.5">Tasks due today</p>
          </div>
        </div>
        <div className="text-center py-8 text-red-400 bg-red-50/50 rounded-xl">
          <p className="text-sm font-medium">Failed to load tasks</p>
          <p className="text-xs text-red-300 mt-1">Please try again later</p>
        </div>
      </div>
    );
  }

  const tasks = Array.isArray(data) ? data : data?.items || data?.tasks || [];

  if (!tasks.length) {
    return (
      <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Today's Tasks</h3>
            <p className="text-sm text-gray-500 mt-0.5">Tasks due today</p>
          </div>
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-100 text-xs font-semibold text-gray-500">
            0
          </span>
        </div>
        <div className="text-center py-10">
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <HiCheckCircle className="w-9 h-9 text-green-400" />
          </div>
          <p className="text-sm font-medium text-gray-700">All caught up!</p>
          <p className="text-xs text-gray-400 mt-1">No tasks due today.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Today's Tasks</h3>
          <p className="text-sm text-gray-500 mt-0.5">Tasks due today</p>
        </div>
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-xs font-bold text-blue-700">
          {tasks.length}
        </span>
      </div>
      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
        {tasks.map((task) => {
          const isCompleted = task.status === 'completed';
          const priority = task.priority?.toLowerCase() || 'medium';

          return (
            <div
              key={task.id}
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-300 group ${
                isCompleted
                  ? 'bg-gray-50/60 border-gray-100 opacity-60'
                  : 'bg-white border-gray-200 hover:bg-gray-50/80 hover:border-gray-300'
              }`}
            >
              {/* Checkbox */}
              <button
                onClick={() => handleToggleComplete(task)}
                className="flex-shrink-0 focus:outline-none transition-transform duration-300 active:scale-90"
                disabled={isCompleted || completeMutation.isPending}
              >
                {isCompleted ? (
                  <HiCheckCircle className="w-5.5 h-5.5 text-green-500 transition-all duration-300 scale-110" />
                ) : (
                  <HiOutlineCheckCircle className="w-5.5 h-5.5 text-gray-300 hover:text-blue-500 transition-colors duration-200" />
                )}
              </button>

              {/* Task title */}
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium truncate transition-all duration-300 ${
                    isCompleted ? 'line-through text-gray-400' : 'text-gray-900'
                  }`}
                >
                  {task.title}
                </p>
              </div>

              {/* Priority dot */}
              <span
                className={`flex-shrink-0 w-2.5 h-2.5 rounded-full ${
                  priorityDots[priority] || priorityDots.medium
                }`}
                title={`${priority} priority`}
              />

              {/* Due time */}
              {task.due_date && (
                <span className="flex-shrink-0 flex items-center gap-1 text-xs text-gray-400 font-medium">
                  <HiOutlineClock className="w-3.5 h-3.5" />
                  {formatTime(task.due_date)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TasksDueToday;
