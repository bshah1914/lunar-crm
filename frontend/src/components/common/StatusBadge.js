import React from 'react';
import {
  LEAD_STATUSES,
  DEAL_STAGES,
  TASK_STATUSES,
  TASK_PRIORITIES,
} from '../../utils/constants';

const STATUS_MAP = {
  lead: LEAD_STATUSES,
  deal: DEAL_STAGES,
  task: TASK_STATUSES,
  priority: TASK_PRIORITIES,
};

const FALLBACK_COLORS = {
  new: { bg: 'bg-blue-100', text: 'text-blue-700' },
  contacted: { bg: 'bg-purple-100', text: 'text-purple-700' },
  qualified: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  lost: { bg: 'bg-red-100', text: 'text-red-700' },
  converted: { bg: 'bg-green-100', text: 'text-green-700' },
  prospecting: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  qualification: { bg: 'bg-purple-100', text: 'text-purple-700' },
  proposal: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  negotiation: { bg: 'bg-orange-100', text: 'text-orange-700' },
  closed_won: { bg: 'bg-green-100', text: 'text-green-700' },
  closed_lost: { bg: 'bg-red-100', text: 'text-red-700' },
  pending: { bg: 'bg-gray-100', text: 'text-gray-700' },
  in_progress: { bg: 'bg-blue-100', text: 'text-blue-700' },
  completed: { bg: 'bg-green-100', text: 'text-green-700' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-700' },
  low: { bg: 'bg-gray-100', text: 'text-gray-700' },
  medium: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  high: { bg: 'bg-orange-100', text: 'text-orange-700' },
  urgent: { bg: 'bg-red-100', text: 'text-red-700' },
  active: { bg: 'bg-green-100', text: 'text-green-700' },
  paused: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  draft: { bg: 'bg-gray-100', text: 'text-gray-700' },
};

const DEFAULT_COLOR = { bg: 'bg-secondary-100', text: 'text-secondary-700' };

const StatusBadge = ({ status, type }) => {
  const statusList = type ? STATUS_MAP[type] : null;
  const statusInfo = statusList?.find((s) => s.value === status);
  const colors = FALLBACK_COLORS[status] || DEFAULT_COLOR;
  const label = statusInfo?.label || status?.replace(/_/g, ' ') || 'Unknown';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${colors.bg} ${colors.text}`}
    >
      {label}
    </span>
  );
};

export default StatusBadge;
