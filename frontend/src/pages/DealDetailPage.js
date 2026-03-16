import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HiArrowLeft,
  HiPencilSquare,
  HiTrash,
  HiCurrencyDollar,
  HiCalendarDays,
  HiBuildingOffice2,
  HiUser,
  HiDocumentText,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { getDeal, updateDeal, deleteDeal } from '../services/deals';
import Modal from '../components/common/Modal';
import DealForm from '../components/pipeline/DealForm';
import StatusBadge from '../components/common/StatusBadge';

const STAGE_OPTIONS = [
  { value: 'lead', label: 'Lead' },
  { value: 'qualification', label: 'Qualification' },
  { value: 'proposal', label: 'Proposal' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'closed_won', label: 'Closed Won' },
  { value: 'closed_lost', label: 'Closed Lost' },
];

const formatCurrency = (value) => {
  if (value == null) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(value);
};

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const DealDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: deal, isLoading, isError } = useQuery({
    queryKey: ['deal', id],
    queryFn: () => getDeal(id),
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateDeal(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deal', id] });
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      setShowEditModal(false);
      toast.success('Deal updated successfully');
    },
    onError: () => {
      toast.error('Failed to update deal');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteDeal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      toast.success('Deal deleted successfully');
      navigate('/pipeline');
    },
    onError: () => {
      toast.error('Failed to delete deal');
    },
  });

  const handleStageChange = (e) => {
    updateMutation.mutate({ stage: e.target.value });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading deal...</p>
        </div>
      </div>
    );
  }

  if (isError || !deal) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-2">Failed to load deal.</p>
          <button
            onClick={() => navigate('/pipeline')}
            className="text-blue-600 hover:text-blue-700 text-sm"
          >
            Back to Pipeline
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/pipeline')}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
          >
            <HiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{deal.title}</h1>
            <div className="flex items-center space-x-3 mt-1">
              <StatusBadge status={deal.stage} type="deal" />
              <span className="text-sm text-gray-500">
                Created {formatDate(deal.created_at)}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowEditModal(true)}
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <HiPencilSquare className="w-4 h-4 mr-1.5" />
            Edit
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-white border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
          >
            <HiTrash className="w-4 h-4 mr-1.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Deal Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Main Info Card */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Deal Information</h2>
            <div className="grid grid-cols-2 gap-6">
              <div className="flex items-start space-x-3">
                <HiCurrencyDollar className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Value</p>
                  <p className="text-lg font-semibold text-gray-900">{formatCurrency(deal.value)}</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <HiCalendarDays className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Expected Close</p>
                  <p className="text-sm font-medium text-gray-900">
                    {formatDate(deal.expected_close_date)}
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <HiBuildingOffice2 className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Customer</p>
                  <p className="text-sm font-medium text-gray-900">
                    {deal.customer_id ? `Customer #${deal.customer_id}` : 'Not assigned'}
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <HiUser className="w-5 h-5 text-orange-600 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Assigned To</p>
                  <p className="text-sm font-medium text-gray-900">
                    {deal.assigned_to ? `User #${deal.assigned_to}` : 'Unassigned'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center space-x-2 mb-4">
              <HiDocumentText className="w-5 h-5 text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900">Notes</h2>
            </div>
            {deal.notes ? (
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{deal.notes}</p>
            ) : (
              <p className="text-sm text-gray-400 italic">No notes added yet.</p>
            )}
          </div>

          {/* Activities Timeline */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Activity Timeline</h2>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Deal created</p>
                  <p className="text-xs text-gray-500">{formatDate(deal.created_at)}</p>
                </div>
              </div>
              {deal.updated_at !== deal.created_at && (
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Last updated</p>
                    <p className="text-xs text-gray-500">{formatDate(deal.updated_at)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stage Change */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Change Stage</h3>
            <select
              value={deal.stage}
              onChange={handleStageChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              {STAGE_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Details</h3>
            <dl className="space-y-3">
              <div>
                <dt className="text-xs text-gray-500">Deal ID</dt>
                <dd className="text-sm font-medium text-gray-900">#{deal.id}</dd>
              </div>
              {deal.lead_id && (
                <div>
                  <dt className="text-xs text-gray-500">Lead ID</dt>
                  <dd className="text-sm font-medium text-gray-900">#{deal.lead_id}</dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-gray-500">Last Updated</dt>
                <dd className="text-sm font-medium text-gray-900">{formatDate(deal.updated_at)}</dd>
              </div>
              {deal.closed_date && (
                <div>
                  <dt className="text-xs text-gray-500">Closed Date</dt>
                  <dd className="text-sm font-medium text-gray-900">{formatDate(deal.closed_date)}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Deal"
        size="lg"
      >
        <DealForm
          deal={deal}
          onSubmit={(data) => updateMutation.mutate(data)}
          onCancel={() => setShowEditModal(false)}
          isLoading={updateMutation.isPending}
        />
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Delete Deal"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete <strong>{deal.title}</strong>? This action cannot be
            undone.
          </p>
          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DealDetailPage;
