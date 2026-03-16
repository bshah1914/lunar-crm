import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HiArrowLeft,
  HiPencilSquare,
  HiTrash,
  HiUserPlus,
  HiSparkles,
  HiEnvelope,
  HiPhone,
  HiBuildingOffice2,
  HiCalendarDays,
  HiClock,
  HiChartBar,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import {
  getLead,
  updateLead,
  deleteLead,
  convertLead,
  getLeadTimeline,
} from '../services/leads';
import { analyzeLead, scoreLead } from '../services/ai';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import LeadForm from '../components/leads/LeadForm';

const getScoreColor = (score) => {
  if (score >= 80) return 'text-green-600 bg-green-100';
  if (score >= 60) return 'text-yellow-600 bg-yellow-100';
  if (score >= 40) return 'text-orange-600 bg-orange-100';
  return 'text-red-600 bg-red-100';
};

const getScoreBarColor = (score) => {
  if (score >= 80) return 'bg-green-500';
  if (score >= 60) return 'bg-yellow-500';
  if (score >= 40) return 'bg-orange-500';
  return 'bg-red-500';
};

const getScoreLabel = (score) => {
  if (score >= 80) return 'Hot';
  if (score >= 60) return 'Warm';
  if (score >= 40) return 'Cool';
  return 'Cold';
};

const LeadDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const { data: lead, isLoading, isError } = useQuery({
    queryKey: ['lead', id],
    queryFn: () => getLead(id),
  });

  const { data: timelineData } = useQuery({
    queryKey: ['leadTimeline', id],
    queryFn: () => getLeadTimeline(id),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateLead(id, data),
    onSuccess: () => {
      toast.success('Lead updated successfully');
      queryClient.invalidateQueries({ queryKey: ['lead', id] });
      setShowEditModal(false);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.detail || 'Failed to update lead');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteLead(id),
    onSuccess: () => {
      toast.success('Lead deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      navigate('/leads');
    },
    onError: (error) => {
      toast.error(error?.response?.data?.detail || 'Failed to delete lead');
    },
  });

  const convertMutation = useMutation({
    mutationFn: () => convertLead(id),
    onSuccess: (data) => {
      toast.success('Lead converted to customer successfully');
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      navigate(data?.customer_id ? `/customers/${data.customer_id}` : '/customers');
    },
    onError: (error) => {
      toast.error(error?.response?.data?.detail || 'Failed to convert lead');
    },
  });

  const timeline = Array.isArray(timelineData)
    ? timelineData
    : timelineData?.items || timelineData?.activities || [];

  if (isLoading) return <LoadingSpinner message="Loading lead details..." />;

  if (isError || !lead) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-2">Failed to load lead.</p>
          <button
            onClick={() => navigate('/leads')}
            className="text-blue-600 hover:underline text-sm"
          >
            Back to Leads
          </button>
        </div>
      </div>
    );
  }

  const score = lead.score || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/leads')}
            className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 transition-colors"
          >
            <HiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{lead.name}</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {lead.company || 'No company'} &middot;{' '}
              <StatusBadge status={lead.status} type="lead" />
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - 2/3 */}
        <div className="lg:col-span-2 space-y-6">
          {/* Lead Info Card */}
          <div className="bg-white rounded-xl border border-secondary-200 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">
              Lead Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50">
                  <HiEnvelope className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Email</p>
                  <p className="text-sm font-medium text-secondary-900">
                    {lead.email || '—'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-50">
                  <HiPhone className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Phone</p>
                  <p className="text-sm font-medium text-secondary-900">
                    {lead.phone || '—'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-50">
                  <HiBuildingOffice2 className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Industry</p>
                  <p className="text-sm font-medium text-secondary-900">
                    {lead.industry || '—'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-orange-50">
                  <HiChartBar className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Company Size</p>
                  <p className="text-sm font-medium text-secondary-900">
                    {lead.company_size || '—'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-indigo-50">
                  <HiCalendarDays className="w-4 h-4 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Source</p>
                  <p className="text-sm font-medium text-secondary-900 capitalize">
                    {lead.source?.replace(/_/g, ' ') || '—'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gray-50">
                  <HiClock className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Created</p>
                  <p className="text-sm font-medium text-secondary-900">
                    {lead.created_at
                      ? new Date(lead.created_at).toLocaleDateString()
                      : '—'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white rounded-xl border border-secondary-200 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 mb-3">
              Notes
            </h2>
            <p className="text-sm text-secondary-600 whitespace-pre-wrap">
              {lead.notes || 'No notes added yet.'}
            </p>
          </div>

          {/* Activity Timeline */}
          <div className="bg-white rounded-xl border border-secondary-200 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">
              Activity Timeline
            </h2>
            {timeline.length === 0 ? (
              <p className="text-sm text-secondary-500 text-center py-6">
                No activity recorded yet.
              </p>
            ) : (
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-secondary-200" />
                <div className="space-y-4">
                  {timeline.map((activity, index) => (
                    <div key={activity.id || index} className="relative flex items-start gap-4 pl-10">
                      <div className="absolute left-2.5 top-1 w-3 h-3 rounded-full bg-blue-500 border-2 border-white ring-2 ring-secondary-200" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-secondary-900">
                          {activity.description || activity.action || activity.type}
                        </p>
                        <p className="text-xs text-secondary-500 mt-0.5">
                          {activity.created_at
                            ? new Date(activity.created_at).toLocaleString()
                            : ''}
                          {activity.user && ` by ${activity.user}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - 1/3 */}
        <div className="space-y-6">
          {/* Lead Score */}
          <div className="bg-white rounded-xl border border-secondary-200 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">
              Lead Score
            </h2>
            <div className="text-center">
              <div
                className={`inline-flex items-center justify-center w-20 h-20 rounded-full text-2xl font-bold ${getScoreColor(score)}`}
              >
                {score}
              </div>
              <p className="text-sm font-medium text-secondary-700 mt-2">
                {getScoreLabel(score)} Lead
              </p>
              <div className="mt-4 w-full">
                <div className="w-full h-3 bg-secondary-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${getScoreBarColor(score)}`}
                    style={{ width: `${Math.min(score, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-secondary-400 mt-1">
                  <span>0</span>
                  <span>50</span>
                  <span>100</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-secondary-200 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">
              Quick Actions
            </h2>
            <div className="space-y-2">
              <button
                onClick={() => setShowEditModal(true)}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-secondary-700 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition-colors"
              >
                <HiPencilSquare className="w-4 h-4" />
                Edit Lead
              </button>
              <button
                onClick={() => convertMutation.mutate()}
                disabled={convertMutation.isPending || lead.status === 'converted'}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <HiUserPlus className="w-4 h-4" />
                Convert to Customer
              </button>
              <button
                onClick={async () => {
                  setAiLoading(true);
                  try {
                    const [analysis, score] = await Promise.all([
                      analyzeLead(id),
                      scoreLead(id),
                    ]);
                    setAiAnalysis({ ...analysis, score: score?.score, scoreFactors: score?.factors, scoreRec: score?.recommendation });
                    queryClient.invalidateQueries({ queryKey: ['lead', id] });
                    toast.success('AI analysis complete');
                  } catch (err) {
                    toast.error('AI analysis failed');
                  } finally {
                    setAiLoading(false);
                  }
                }}
                disabled={aiLoading}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-purple-700 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors disabled:opacity-50"
              >
                {aiLoading ? (
                  <><div className="animate-spin rounded-full h-4 w-4 border-2 border-purple-700 border-t-transparent" /> Analyzing...</>
                ) : (
                  <><HiSparkles className="w-4 h-4" /> AI Analysis</>
                )}
              </button>
              {aiAnalysis && (
                <div className="mt-3 p-4 bg-purple-50 rounded-xl border border-purple-100 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-purple-600 uppercase">AI Score</span>
                    <span className={`text-lg font-bold ${aiAnalysis.score >= 70 ? 'text-green-600' : aiAnalysis.score >= 40 ? 'text-amber-600' : 'text-red-600'}`}>
                      {aiAnalysis.score}/100
                    </span>
                  </div>
                  <p className="text-xs text-purple-700 font-medium">{aiAnalysis.scoreRec}</p>
                  <div>
                    <p className="text-xs font-bold text-gray-600 mb-1">Priority: <span className="capitalize">{aiAnalysis.priority}</span></p>
                    <p className="text-xs font-bold text-gray-600 mb-1">Next Action:</p>
                    <p className="text-xs text-gray-700">{aiAnalysis.next_action}</p>
                  </div>
                  {aiAnalysis.suggestions?.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-gray-600 mb-1">Suggestions:</p>
                      <ul className="space-y-1">
                        {aiAnalysis.suggestions.map((s, i) => (
                          <li key={i} className="text-xs text-gray-700 flex items-start gap-1">
                            <span className="text-purple-500 mt-0.5">-</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              >
                <HiTrash className="w-4 h-4" />
                Delete Lead
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Lead"
        size="lg"
      >
        <LeadForm
          lead={lead}
          onSubmit={(data) => updateMutation.mutate(data)}
          onCancel={() => setShowEditModal(false)}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Delete Lead"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-secondary-600">
            Are you sure you want to delete <strong>{lead.name}</strong>? This
            action cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="px-4 py-2 text-sm font-medium text-secondary-700 bg-white border border-secondary-300 rounded-lg hover:bg-secondary-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default LeadDetailPage;
