import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiCalendarDays,
  HiBuildingOffice2,
  HiUser,
  HiBars3,
} from 'react-icons/hi2';

const STAGE_COLORS = {
  lead: { border: 'border-l-blue-500', dot: 'bg-blue-500' },
  qualification: { border: 'border-l-indigo-500', dot: 'bg-indigo-500' },
  proposal: { border: 'border-l-purple-500', dot: 'bg-purple-500' },
  negotiation: { border: 'border-l-amber-500', dot: 'bg-amber-500' },
  closed_won: { border: 'border-l-emerald-500', dot: 'bg-emerald-500' },
  closed_lost: { border: 'border-l-red-500', dot: 'bg-red-500' },
};

const priorityColor = (priority) => {
  switch (priority) {
    case 'high':
      return 'bg-red-400';
    case 'medium':
      return 'bg-amber-400';
    case 'low':
      return 'bg-green-400';
    default:
      return 'bg-gray-300';
  }
};

const valueTierColor = (value) => {
  if (value >= 100000) return 'bg-emerald-500';
  if (value >= 50000) return 'bg-blue-500';
  if (value >= 10000) return 'bg-amber-400';
  return 'bg-gray-300';
};

const formatCurrency = (value) => {
  if (value == null) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const formatDate = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const DealCard = ({ deal, provided, snapshot, stageKey }) => {
  const navigate = useNavigate();
  const colors = STAGE_COLORS[stageKey || deal.stage || 'lead'] || STAGE_COLORS.lead;

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      className={`group relative bg-white rounded-xl border border-gray-100 border-l-4 ${colors.border} mb-3 cursor-pointer select-none transition-all duration-200 ease-in-out ${
        snapshot.isDragging
          ? 'shadow-xl ring-2 ring-blue-200 scale-[1.03] rotate-1'
          : 'shadow-sm hover:shadow-lg hover:scale-[1.01]'
      }`}
      onClick={() => navigate(`/deals/${deal.id}`)}
    >
      <div className="flex">
        {/* Drag handle */}
        <div
          {...provided.dragHandleProps}
          className="flex items-center px-1.5 text-gray-300 hover:text-gray-500 transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          <HiBars3 className="w-4 h-4" />
        </div>

        {/* Card content */}
        <div className="flex-1 p-3 pl-1 min-w-0">
          {/* Title row */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <h4 className="text-sm font-bold text-gray-900 truncate leading-tight flex-1">
              {deal.title}
            </h4>
            {/* Assigned user avatar */}
            {deal.assigned_to_name || deal.assigned_to ? (
              <div
                className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center flex-shrink-0"
                title={deal.assigned_to_name || `User #${deal.assigned_to}`}
              >
                <span className="text-[10px] font-bold text-white leading-none">
                  {getInitials(deal.assigned_to_name || `U ${deal.assigned_to}`)}
                </span>
              </div>
            ) : null}
          </div>

          {/* Value */}
          <p className="text-lg font-extrabold text-emerald-600 leading-tight mb-2">
            {formatCurrency(deal.value)}
          </p>

          {/* Company */}
          {(deal.customer_name || deal.customer_id) && (
            <div className="flex items-center text-xs text-gray-400 mb-1.5">
              <HiBuildingOffice2 className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
              <span className="truncate">
                {deal.customer_name || `Customer #${deal.customer_id}`}
              </span>
            </div>
          )}

          {/* Expected close date */}
          {deal.expected_close_date && (
            <div className="flex items-center text-xs text-gray-400 mb-2">
              <HiCalendarDays className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
              <span>{formatDate(deal.expected_close_date)}</span>
            </div>
          )}

          {/* Assigned to (text fallback when no name) */}
          {!deal.assigned_to_name && deal.assigned_to && (
            <div className="flex items-center text-xs text-gray-400 mb-2">
              <HiUser className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
              <span>Assigned #{deal.assigned_to}</span>
            </div>
          )}

          {/* Bottom indicator dots */}
          <div className="flex items-center gap-1.5 pt-1 border-t border-gray-50">
            <span
              className={`w-2 h-2 rounded-full ${priorityColor(deal.priority)}`}
              title={`Priority: ${deal.priority || 'unset'}`}
            />
            <span
              className={`w-2 h-2 rounded-full ${valueTierColor(deal.value)}`}
              title={`Value tier`}
            />
            {deal.probability != null && (
              <span className="ml-auto text-[10px] font-medium text-gray-400">
                {deal.probability}%
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealCard;
