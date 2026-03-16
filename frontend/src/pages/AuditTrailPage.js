import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  HiShieldCheck,
  HiChevronDown,
  HiChevronUp,
  HiChevronLeft,
  HiChevronRight,
  HiFunnel,
} from 'react-icons/hi2';
import { getAuditLogs } from '../services/search';

const ENTITY_TYPES = ['All', 'Lead', 'Customer', 'Deal', 'Task', 'Campaign'];

const ACTION_COLORS = {
  create: { bg: 'bg-green-100', text: 'text-green-700' },
  update: { bg: 'bg-blue-100', text: 'text-blue-700' },
  delete: { bg: 'bg-red-100', text: 'text-red-700' },
  convert: { bg: 'bg-purple-100', text: 'text-purple-700' },
  bulk: { bg: 'bg-amber-100', text: 'text-amber-700' },
};

const ENTITY_BADGE_COLORS = {
  lead: { bg: 'bg-sky-50', text: 'text-sky-700' },
  customer: { bg: 'bg-emerald-50', text: 'text-emerald-700' },
  deal: { bg: 'bg-violet-50', text: 'text-violet-700' },
  task: { bg: 'bg-orange-50', text: 'text-orange-700' },
  campaign: { bg: 'bg-pink-50', text: 'text-pink-700' },
};

const formatTimestamp = (dateStr) => {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const PAGE_SIZE = 20;

const AuditTrailPage = () => {
  const [entityFilter, setEntityFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [expandedRow, setExpandedRow] = useState(null);

  const queryParams = useMemo(() => {
    const params = { skip: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE };
    if (entityFilter !== 'All') {
      params.entity_type = entityFilter.toLowerCase();
    }
    return params;
  }, [entityFilter, page]);

  const { data: auditData = [], isLoading, isError } = useQuery({
    queryKey: ['audit-logs', queryParams],
    queryFn: () => getAuditLogs(queryParams),
  });

  const auditLogs = useMemo(() => {
    return Array.isArray(auditData) ? auditData : auditData?.items || auditData?.data || [];
  }, [auditData]);

  const toggleRow = (id) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  const handleEntityFilterChange = (val) => {
    setEntityFilter(val);
    setPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading audit logs...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-2">Failed to load audit logs.</p>
          <p className="text-gray-400 text-sm">Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-700 via-gray-800 to-slate-800 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <HiShieldCheck className="w-7 h-7" />
              Audit Trail
            </h1>
            <p className="text-gray-300 text-sm mt-1">
              Track all changes and activities across the system
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <HiFunnel className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-600">Filter by:</span>
          </div>
          <div className="flex bg-gray-100 rounded-xl p-1 flex-wrap">
            {ENTITY_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => handleEntityFilterChange(type)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                  entityFilter === type
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Table */}
      {auditLogs.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <HiShieldCheck className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No audit logs found</p>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your filters or check back later</p>
        </div>
      ) : (
        <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200">
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Timestamp</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Entity Type</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Entity ID</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {auditLogs.map((log, idx) => {
                  const action = (log.action || '').toLowerCase();
                  const actionColor = ACTION_COLORS[action] || { bg: 'bg-gray-100', text: 'text-gray-700' };
                  const entityType = (log.entity_type || '').toLowerCase();
                  const entityBadge = ENTITY_BADGE_COLORS[entityType] || { bg: 'bg-gray-50', text: 'text-gray-600' };
                  const logId = log.id || idx;
                  const isExpanded = expandedRow === logId;
                  const details = log.details || log.changes || log.metadata || null;

                  return (
                    <React.Fragment key={logId}>
                      <tr className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">
                          {formatTimestamp(log.timestamp || log.created_at)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 whitespace-nowrap font-medium">
                          {log.user_name || log.user_email || `User #${log.user_id || 'N/A'}`}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${actionColor.bg} ${actionColor.text}`}>
                            {log.action || 'unknown'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${entityBadge.bg} ${entityBadge.text}`}>
                            {log.entity_type || 'unknown'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap font-mono">
                          {log.entity_id || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {details ? (
                            <button
                              onClick={() => toggleRow(logId)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
                            >
                              {isExpanded ? 'Hide' : 'View'}
                              {isExpanded ? (
                                <HiChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <HiChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400">--</span>
                          )}
                        </td>
                      </tr>
                      {isExpanded && details && (
                        <tr>
                          <td colSpan={6} className="px-6 py-4 bg-gray-50/50">
                            <div className="max-w-full overflow-auto">
                              <pre className="text-xs text-gray-600 bg-white border border-gray-200 rounded-lg p-4 overflow-auto max-h-60 font-mono whitespace-pre-wrap">
                                {typeof details === 'string' ? details : JSON.stringify(details, null, 2)}
                              </pre>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50/50">
            <p className="text-sm text-gray-500">
              Page {page} {auditLogs.length < PAGE_SIZE && ' (last page)'}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <HiChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={auditLogs.length < PAGE_SIZE}
                className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
                <HiChevronRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditTrailPage;
