import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HiPlus,
  HiMegaphone,
  HiCurrencyDollar,
  HiUsers,
  HiArrowTrendingUp,
  HiCalendarDays,
  HiEnvelope,
  HiGlobeAlt,
  HiCursorArrowRays,
  HiDocumentText,
  HiUserGroup,
  HiPencilSquare,
  HiEye,
  HiChartBarSquare,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { getCampaigns, createCampaign, updateCampaign, deleteCampaign } from '../services/campaigns';
import Modal from '../components/common/Modal';
import CampaignForm from '../components/marketing/CampaignForm';

const CHANNEL_LABELS = {
  email: 'Email',
  social: 'Social',
  ppc: 'PPC',
  content: 'Content',
  referral: 'Referral',
};

const CHANNEL_ICONS = {
  email: HiEnvelope,
  social: HiGlobeAlt,
  ppc: HiCursorArrowRays,
  content: HiDocumentText,
  referral: HiUserGroup,
};

const CHANNEL_COLORS = {
  email: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  social: { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
  ppc: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  content: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
  referral: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
};

const STATUS_BORDER_COLORS = {
  active: 'border-t-green-500',
  draft: 'border-t-gray-400',
  paused: 'border-t-yellow-500',
  completed: 'border-t-blue-500',
};

const STATUS_BADGE_COLORS = {
  active: { bg: 'bg-green-100', text: 'text-green-700' },
  draft: { bg: 'bg-gray-100', text: 'text-gray-700' },
  paused: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  completed: { bg: 'bg-blue-100', text: 'text-blue-700' },
};

const STATUS_FILTERS = ['all', 'active', 'draft', 'paused', 'completed'];
const CHANNEL_FILTERS = ['all', 'email', 'social', 'ppc', 'content', 'referral'];

const formatCurrency = (value) => {
  if (value == null) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const CampaignsPage = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [viewingCampaign, setViewingCampaign] = useState(null);

  const { data: campaigns = [], isLoading, isError } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => getCampaigns(),
  });

  const allCampaigns = useMemo(() => {
    return Array.isArray(campaigns) ? campaigns : campaigns?.items || campaigns?.data || [];
  }, [campaigns]);

  const filteredCampaigns = useMemo(() => {
    return allCampaigns.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (channelFilter !== 'all' && c.channel !== channelFilter) return false;
      return true;
    });
  }, [allCampaigns, statusFilter, channelFilter]);

  // Summary stats
  const summaryStats = useMemo(() => {
    const total = allCampaigns.length;
    const active = allCampaigns.filter((c) => c.status === 'active').length;
    const totalBudget = allCampaigns.reduce((sum, c) => sum + (c.budget || 0), 0);
    const withConversion = allCampaigns.filter((c) => c.conversion_rate != null && c.conversion_rate > 0);
    const avgConversion = withConversion.length > 0
      ? withConversion.reduce((sum, c) => sum + (c.conversion_rate || 0), 0) / withConversion.length
      : 0;
    return { total, active, totalBudget, avgConversion };
  }, [allCampaigns]);

  const createMutation = useMutation({
    mutationFn: createCampaign,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      setShowModal(false);
      setEditingCampaign(null);
      toast.success('Campaign created successfully');
    },
    onError: () => toast.error('Failed to create campaign'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateCampaign(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      setShowModal(false);
      setEditingCampaign(null);
      toast.success('Campaign updated successfully');
    },
    onError: () => toast.error('Failed to update campaign'),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading campaigns...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-2">Failed to load campaigns.</p>
          <p className="text-gray-400 text-sm">Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-700 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <HiMegaphone className="w-7 h-7" />
              Marketing Campaigns
            </h1>
            <p className="text-purple-100 text-sm mt-1">
              Track and manage all your marketing efforts
            </p>
          </div>
          <button
            onClick={() => {
              setEditingCampaign(null);
              setShowModal(true);
            }}
            className="inline-flex items-center px-5 py-2.5 bg-white/20 backdrop-blur-sm text-white text-sm font-semibold rounded-xl hover:bg-white/30 transition-all border border-white/25 shadow-sm"
          >
            <HiPlus className="w-4 h-4 mr-2" />
            New Campaign
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Campaigns</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{summaryStats.total}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center">
              <HiMegaphone className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Active</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{summaryStats.active}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
              <HiChartBarSquare className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Budget</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(summaryStats.totalBudget)}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
              <HiCurrencyDollar className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Conversion</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{summaryStats.avgConversion.toFixed(1)}%</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
              <HiArrowTrendingUp className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Status Tabs */}
          <div className="flex bg-gray-100 rounded-xl p-1 flex-wrap">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all capitalize ${
                  statusFilter === s
                    ? 'bg-white text-purple-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {s === 'all' ? 'All' : s}
              </button>
            ))}
          </div>

          {/* Channel Dropdown */}
          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none appearance-none bg-white cursor-pointer"
          >
            {CHANNEL_FILTERS.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? 'All Channels' : CHANNEL_LABELS[c] || c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Campaign Cards Grid */}
      {filteredCampaigns.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <HiMegaphone className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No campaigns found</p>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your filters or create a new campaign</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredCampaigns.map((campaign) => {
            const channelColor = CHANNEL_COLORS[campaign.channel] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
            const ChannelIcon = CHANNEL_ICONS[campaign.channel] || HiMegaphone;
            const statusBorder = STATUS_BORDER_COLORS[campaign.status] || 'border-t-gray-400';
            const statusBadge = STATUS_BADGE_COLORS[campaign.status] || { bg: 'bg-gray-100', text: 'text-gray-700' };
            const conversionRate = campaign.conversion_rate || 0;

            return (
              <div
                key={campaign.id}
                className={`group bg-white rounded-xl border border-gray-200 border-t-4 ${statusBorder} shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-1 overflow-hidden`}
              >
                <div className="p-5">
                  {/* Header: name + status badge */}
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-base font-bold text-gray-900 truncate mr-3">
                      {campaign.campaign_name}
                    </h3>
                    <span
                      className={`flex-shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusBadge.bg} ${statusBadge.text}`}
                    >
                      {campaign.status}
                    </span>
                  </div>

                  {/* Channel badge */}
                  <div className="mb-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${channelColor.bg} ${channelColor.text}`}
                    >
                      <ChannelIcon className="w-3.5 h-3.5 mr-1.5" />
                      {CHANNEL_LABELS[campaign.channel] || campaign.channel}
                    </span>
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-center mb-1">
                        <HiCurrencyDollar className="w-4 h-4 text-green-500" />
                      </div>
                      <p className="text-sm font-bold text-gray-900">{formatCurrency(campaign.budget)}</p>
                      <p className="text-xs text-gray-500">Budget</p>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-center mb-1">
                        <HiUsers className="w-4 h-4 text-blue-500" />
                      </div>
                      <p className="text-sm font-bold text-gray-900">{campaign.leads_generated || 0}</p>
                      <p className="text-xs text-gray-500">Leads</p>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-center mb-1">
                        <HiArrowTrendingUp className="w-4 h-4 text-purple-500" />
                      </div>
                      <p className="text-sm font-bold text-gray-900">{conversionRate.toFixed(1)}%</p>
                      <p className="text-xs text-gray-500">Conv.</p>
                    </div>
                  </div>

                  {/* Conversion progress bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                      <span>Conversion Rate</span>
                      <span className="font-medium text-gray-700">{conversionRate.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-500"
                        style={{ width: `${Math.min(conversionRate, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Date range */}
                  <div className="flex items-center text-xs text-gray-500 mb-4">
                    <HiCalendarDays className="w-4 h-4 mr-1.5 text-gray-400" />
                    <span>{formatDate(campaign.start_date)} - {formatDate(campaign.end_date)}</span>
                  </div>

                  {/* Action buttons (visible on hover) */}
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => {
                        setEditingCampaign(campaign);
                        setShowModal(true);
                      }}
                      className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      <HiPencilSquare className="w-3.5 h-3.5 mr-1.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setEditingCampaign(campaign);
                        setShowModal(true);
                      }}
                      className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-purple-600 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                    >
                      <HiEye className="w-3.5 h-3.5 mr-1.5" />
                      View Details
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
          setEditingCampaign(null);
        }}
        title={editingCampaign ? 'Edit Campaign' : 'New Campaign'}
        size="lg"
      >
        <CampaignForm
          campaign={editingCampaign}
          onSubmit={(data) => {
            if (editingCampaign) {
              updateMutation.mutate({ id: editingCampaign.id, data });
            } else {
              createMutation.mutate(data);
            }
          }}
          onCancel={() => {
            setShowModal(false);
            setEditingCampaign(null);
          }}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>
    </div>
  );
};

export default CampaignsPage;
