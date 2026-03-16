import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  HiOutlinePhone,
  HiOutlineEnvelope,
  HiOutlineCalendarDays,
  HiOutlineDocumentText,
  HiOutlineClipboardDocumentCheck,
  HiOutlineSignal,
} from 'react-icons/hi2';
import api from '../../services/api';

const activityIcons = {
  call: { icon: HiOutlinePhone, bg: 'bg-green-100', text: 'text-green-600', ring: 'ring-green-200' },
  email: { icon: HiOutlineEnvelope, bg: 'bg-blue-100', text: 'text-blue-600', ring: 'ring-blue-200' },
  meeting: { icon: HiOutlineCalendarDays, bg: 'bg-purple-100', text: 'text-purple-600', ring: 'ring-purple-200' },
  note: { icon: HiOutlineDocumentText, bg: 'bg-amber-100', text: 'text-amber-600', ring: 'ring-amber-200' },
  task: { icon: HiOutlineClipboardDocumentCheck, bg: 'bg-indigo-100', text: 'text-indigo-600', ring: 'ring-indigo-200' },
};

const getActivityMeta = (type) => {
  return activityIcons[type] || { icon: HiOutlineSignal, bg: 'bg-gray-100', text: 'text-gray-600', ring: 'ring-gray-200' };
};

const timeAgo = (dateString) => {
  if (!dateString) return '';
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
};

const fetchRecentActivities = async () => {
  const response = await api.get('/activities', { params: { limit: 8 } });
  return response.data;
};

const LoadingSkeleton = () => (
  <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
    <div className="flex items-center justify-between mb-6">
      <div>
        <div className="h-5 w-32 bg-gray-200 rounded-lg animate-pulse" />
        <div className="h-3 w-44 bg-gray-100 rounded-lg animate-pulse mt-2" />
      </div>
      <div className="h-4 w-14 bg-gray-100 rounded animate-pulse" />
    </div>
    <div className="space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="flex items-start gap-3">
          <div className="w-9 h-9 bg-gray-100 rounded-full animate-pulse flex-shrink-0" />
          <div className="flex-1">
            <div className="h-4 w-3/4 bg-gray-100 rounded animate-pulse" />
            <div className="h-3 w-1/2 bg-gray-50 rounded animate-pulse mt-2" />
          </div>
          <div className="h-3 w-12 bg-gray-50 rounded animate-pulse" />
        </div>
      ))}
    </div>
  </div>
);

const RecentActivity = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['recentActivities'],
    queryFn: fetchRecentActivities,
  });

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (isError) {
    return (
      <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            <p className="text-sm text-gray-500 mt-0.5">Latest interactions</p>
          </div>
        </div>
        <div className="text-center py-8 text-red-400 bg-red-50/50 rounded-xl">
          <p className="text-sm font-medium">Failed to load recent activities</p>
          <p className="text-xs text-red-300 mt-1">Please try again later</p>
        </div>
      </div>
    );
  }

  const activities = Array.isArray(data) ? data : data?.items || data?.activities || [];
  const displayItems = activities.slice(0, 6);

  if (!displayItems.length) {
    return (
      <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            <p className="text-sm text-gray-500 mt-0.5">Latest interactions</p>
          </div>
        </div>
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <HiOutlineSignal className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400">No recent activities yet</p>
          <p className="text-xs text-gray-300 mt-1">Activities will appear here as they happen</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          <p className="text-sm text-gray-500 mt-0.5">Latest interactions</p>
        </div>
        <a
          href="/activities"
          className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          View All
        </a>
      </div>

      <div className="relative max-h-[380px] overflow-y-auto pr-1" style={{
        maskImage: 'linear-gradient(to bottom, black 85%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 85%, transparent 100%)',
      }}>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-[17px] top-4 bottom-4 w-px bg-gray-200" />

          <div className="space-y-1">
            {displayItems.map((activity, index) => {
              const meta = getActivityMeta(activity.type || activity.activity_type);
              const IconComponent = meta.icon;

              return (
                <div
                  key={activity.id || index}
                  className="relative flex items-start gap-3 p-2.5 rounded-xl hover:bg-gray-50/80 transition-colors duration-200 group"
                >
                  {/* Icon circle */}
                  <div
                    className={`relative z-10 flex-shrink-0 w-9 h-9 ${meta.bg} rounded-full flex items-center justify-center ring-2 ${meta.ring} ring-offset-1 ring-offset-white transition-transform duration-200 group-hover:scale-110`}
                  >
                    <IconComponent className={`w-4 h-4 ${meta.text}`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 pt-0.5">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {activity.subject || activity.title || 'Activity'}
                    </p>
                    {(activity.description || activity.notes) && (
                      <p className="text-xs text-gray-500 truncate mt-0.5 leading-relaxed">
                        {(activity.description || activity.notes)?.substring(0, 100)}
                      </p>
                    )}
                  </div>

                  {/* Time */}
                  <span className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0 pt-1 font-medium">
                    {timeAgo(activity.created_at || activity.date)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecentActivity;
