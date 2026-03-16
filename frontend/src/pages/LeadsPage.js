import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HiPlus,
  HiMagnifyingGlass,
  HiChevronLeft,
  HiChevronRight,
  HiFunnel,
  HiArrowDownTray,
  HiArrowUpTray,
  HiListBullet,
  HiSquares2X2,
  HiXMark,
  HiDocumentDuplicate,
  HiCheckCircle,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { getLeads, createLead } from '../services/leads';
import { LEAD_STATUSES, LEAD_SOURCES } from '../utils/constants';
import Modal from '../components/common/Modal';
import LeadForm from '../components/leads/LeadForm';

const PAGE_SIZE = 10;

const getScoreColor = (score) => {
  if (score >= 60) return 'bg-emerald-500';
  if (score >= 30) return 'bg-amber-500';
  return 'bg-red-500';
};

const getScoreTextColor = (score) => {
  if (score >= 60) return 'text-emerald-700';
  if (score >= 30) return 'text-amber-700';
  return 'text-red-700';
};

const getScoreBgColor = (score) => {
  if (score >= 60) return 'bg-emerald-50';
  if (score >= 30) return 'bg-amber-50';
  return 'bg-red-50';
};

const statusColorMap = {
  new: { dot: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  contacted: { dot: 'bg-violet-500', bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200' },
  qualified: { dot: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  lost: { dot: 'bg-red-500', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  converted: { dot: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
};

const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const avatarColors = [
  'bg-blue-500', 'bg-indigo-500', 'bg-violet-500', 'bg-pink-500',
  'bg-rose-500', 'bg-emerald-500', 'bg-teal-500', 'bg-cyan-500',
];

const getAvatarColor = (name) => {
  if (!name) return avatarColors[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
};

const getRelativeTime = (dateStr) => {
  if (!dateStr) return '--';
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return date.toLocaleDateString();
};

const LeadsPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [scoreFilter, setScoreFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [copiedEmail, setCopiedEmail] = useState(null);

  const queryParams = {
    skip: (page - 1) * PAGE_SIZE,
    limit: PAGE_SIZE,
    ...(search && { search }),
    ...(statusFilter && { status: statusFilter }),
    ...(sourceFilter && { source: sourceFilter }),
  };

  const { data, isLoading } = useQuery({
    queryKey: ['leads', queryParams],
    queryFn: () => getLeads(queryParams),
    keepPreviousData: true,
  });

  const createMutation = useMutation({
    mutationFn: createLead,
    onSuccess: () => {
      toast.success('Lead created successfully');
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setShowAddModal(false);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.detail || 'Failed to create lead');
    },
  });

  const leads = Array.isArray(data) ? data : data?.items || data?.leads || [];
  const totalCount = data?.total || data?.count || leads.length;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  const filteredLeads = useMemo(() => {
    if (!scoreFilter) return leads;
    return leads.filter((lead) => {
      const s = lead.score || 0;
      if (scoreFilter === 'high') return s > 60;
      if (scoreFilter === 'medium') return s >= 30 && s <= 60;
      if (scoreFilter === 'low') return s < 30;
      return true;
    });
  }, [leads, scoreFilter]);

  const hasActiveFilters = search || statusFilter || sourceFilter || scoreFilter;

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setSourceFilter('');
    setScoreFilter('');
    setPage(1);
  };

  const handleRowClick = (lead) => {
    navigate(`/leads/${lead.id}`);
  };

  const handleAddSubmit = (formData) => {
    createMutation.mutate(formData);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  const handleSourceChange = (e) => {
    setSourceFilter(e.target.value);
    setPage(1);
  };

  const handleCopyEmail = (e, email) => {
    e.stopPropagation();
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    toast.success('Email copied');
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    if (start > 1) {
      pages.push(1);
      if (start > 2) pages.push('...');
    }
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages) {
      if (end < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  const sourceLabel = (value) => {
    const found = LEAD_SOURCES.find((s) => s.value === value);
    return found ? found.label : value || '--';
  };

  return (
    <div className="space-y-6">
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl px-6 py-8 shadow-lg shadow-blue-500/10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white">Lead Management</h1>
              <span className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-sm font-medium rounded-full">
                {totalCount} leads
              </span>
            </div>
            <p className="text-blue-100 mt-1 text-sm">
              Track, manage, and convert your sales leads
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {}}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-sm text-white text-sm font-medium rounded-xl hover:bg-white/20 transition-colors border border-white/20"
            >
              <HiArrowUpTray className="w-4 h-4" />
              Import
            </button>
            <button
              onClick={() => {}}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-sm text-white text-sm font-medium rounded-xl hover:bg-white/20 transition-colors border border-white/20"
            >
              <HiArrowDownTray className="w-4 h-4" />
              Export
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-blue-700 text-sm font-semibold rounded-xl hover:bg-blue-50 transition-colors shadow-lg shadow-black/10"
            >
              <HiPlus className="w-4 h-4" />
              Add Lead
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <HiMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or company..."
              value={search}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 focus:bg-white transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Status filter */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={handleStatusChange}
                className="appearance-none pl-3 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white cursor-pointer transition-all"
              >
                <option value="">All Statuses</option>
                {LEAD_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <HiFunnel className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>

            {/* Source filter */}
            <div className="relative">
              <select
                value={sourceFilter}
                onChange={handleSourceChange}
                className="appearance-none pl-3 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white cursor-pointer transition-all"
              >
                <option value="">All Sources</option>
                {LEAD_SOURCES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <HiFunnel className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>

            {/* Score filter */}
            <div className="relative">
              <select
                value={scoreFilter}
                onChange={(e) => { setScoreFilter(e.target.value); setPage(1); }}
                className="appearance-none pl-3 pr-8 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white cursor-pointer transition-all"
              >
                <option value="">All Scores</option>
                <option value="high">High (&gt;60)</option>
                <option value="medium">Medium (30-60)</option>
                <option value="low">Low (&lt;30)</option>
              </select>
              <HiFunnel className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>

            {/* Clear filters */}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium"
              >
                <HiXMark className="w-4 h-4" />
                Clear Filters
              </button>
            )}

            {/* View toggle */}
            <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden ml-auto">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 transition-colors ${viewMode === 'list' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <HiListBullet className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 transition-colors ${viewMode === 'grid' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <HiSquares2X2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table / Grid */}
      {viewMode === 'list' ? (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-sm text-gray-500">Loading leads...</p>
              </div>
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <HiMagnifyingGlass className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-900 font-medium">No leads found</p>
              <p className="text-gray-500 text-sm mt-1">Create your first lead to get started.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Name</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Email</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Status</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Score</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Source</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Last Activity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredLeads.map((lead) => {
                    const colors = statusColorMap[lead.status] || statusColorMap.new;
                    const statusObj = LEAD_STATUSES.find((s) => s.value === lead.status);
                    return (
                      <tr
                        key={lead.id}
                        onClick={() => handleRowClick(lead)}
                        className="hover:bg-blue-50/50 cursor-pointer transition-colors group"
                      >
                        {/* Name + Company */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full ${getAvatarColor(lead.name)} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                              <span className="text-white text-sm font-semibold">{getInitials(lead.name)}</span>
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                                {lead.name || 'Unnamed'}
                              </p>
                              <p className="text-xs text-gray-500">{lead.company || 'No company'}</p>
                            </div>
                          </div>
                        </td>

                        {/* Email with copy */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600 truncate max-w-[180px]">{lead.email || '--'}</span>
                            {lead.email && (
                              <button
                                onClick={(e) => handleCopyEmail(e, lead.email)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-100 rounded"
                                title="Copy email"
                              >
                                {copiedEmail === lead.email ? (
                                  <HiCheckCircle className="w-4 h-4 text-emerald-500" />
                                ) : (
                                  <HiDocumentDuplicate className="w-4 h-4 text-gray-400" />
                                )}
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Status pill */}
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text} border ${colors.border}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
                            {statusObj?.label || lead.status}
                          </span>
                        </td>

                        {/* Score bar */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${getScoreColor(lead.score)} transition-all`}
                                style={{ width: `${Math.min(lead.score || 0, 100)}%` }}
                              />
                            </div>
                            <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${getScoreBgColor(lead.score)} ${getScoreTextColor(lead.score)}`}>
                              {lead.score || 0}
                            </span>
                          </div>
                        </td>

                        {/* Source badge */}
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-600">
                            {sourceLabel(lead.source)}
                          </span>
                        </td>

                        {/* Last activity */}
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-500">
                            {getRelativeTime(lead.updated_at || lead.created_at)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-200 gap-3">
              <p className="text-sm text-gray-500">
                Showing{' '}
                <span className="font-medium text-gray-700">{(page - 1) * PAGE_SIZE + 1}</span>
                {' to '}
                <span className="font-medium text-gray-700">{Math.min(page * PAGE_SIZE, totalCount)}</span>
                {' of '}
                <span className="font-medium text-gray-700">{totalCount}</span> leads
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <HiChevronLeft className="w-4 h-4" />
                </button>
                {getPageNumbers().map((pg, idx) =>
                  pg === '...' ? (
                    <span key={`ellipsis-${idx}`} className="px-2 text-gray-400 text-sm">...</span>
                  ) : (
                    <button
                      key={pg}
                      onClick={() => setPage(pg)}
                      className={`min-w-[36px] h-9 rounded-lg text-sm font-medium transition-colors ${
                        pg === page
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {pg}
                    </button>
                  )
                )}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <HiChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Grid View */
        <div>
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <p className="text-gray-900 font-medium">No leads found</p>
              <p className="text-gray-500 text-sm mt-1">Create your first lead to get started.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredLeads.map((lead) => {
                  const colors = statusColorMap[lead.status] || statusColorMap.new;
                  const statusObj = LEAD_STATUSES.find((s) => s.value === lead.status);
                  return (
                    <div
                      key={lead.id}
                      onClick={() => handleRowClick(lead)}
                      className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-md hover:border-blue-200 cursor-pointer transition-all group"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-11 h-11 rounded-full ${getAvatarColor(lead.name)} flex items-center justify-center shadow-sm`}>
                            <span className="text-white text-sm font-semibold">{getInitials(lead.name)}</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                              {lead.name || 'Unnamed'}
                            </p>
                            <p className="text-xs text-gray-500">{lead.company || 'No company'}</p>
                          </div>
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
                          {statusObj?.label || lead.status}
                        </span>
                      </div>
                      <div className="space-y-2.5 text-sm">
                        <p className="text-gray-500 truncate">{lead.email || 'No email'}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-400">Score</span>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${getScoreColor(lead.score)}`}
                                style={{ width: `${Math.min(lead.score || 0, 100)}%` }}
                              />
                            </div>
                            <span className={`text-xs font-bold ${getScoreTextColor(lead.score)}`}>{lead.score || 0}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-500">
                            {sourceLabel(lead.source)}
                          </span>
                          <span className="text-xs text-gray-400">
                            {getRelativeTime(lead.updated_at || lead.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Grid pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-1 mt-6">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <HiChevronLeft className="w-4 h-4" />
                  </button>
                  {getPageNumbers().map((pg, idx) =>
                    pg === '...' ? (
                      <span key={`ellipsis-${idx}`} className="px-2 text-gray-400 text-sm">...</span>
                    ) : (
                      <button
                        key={pg}
                        onClick={() => setPage(pg)}
                        className={`min-w-[36px] h-9 rounded-lg text-sm font-medium transition-colors ${
                          pg === page
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {pg}
                      </button>
                    )
                  )}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <HiChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Add Lead Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Lead"
        size="lg"
      >
        <LeadForm
          onSubmit={handleAddSubmit}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>
    </div>
  );
};

export default LeadsPage;
