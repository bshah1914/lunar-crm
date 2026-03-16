import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HiArrowLeft,
  HiPencilSquare,
  HiTrash,
  HiEnvelope,
  HiPhone,
  HiBuildingOffice2,
  HiMapPin,
  HiCalendarDays,
  HiClock,
  HiCurrencyDollar,
  HiClipboardDocument,
  HiCheckCircle,
  HiExclamationTriangle,
  HiArrowPath,
  HiChatBubbleLeft,
  HiDocumentText,
  HiUserCircle,
  HiBolt,
  HiChevronRight,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { getCustomer, updateCustomer, deleteCustomer } from '../services/customers';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import CustomerForm from '../components/customers/CustomerForm';

const PLAN_COLORS = {
  basic: { bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-400' },
  pro: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  enterprise: { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500' },
};

const ACTIVITY_COLORS = {
  call: { dot: 'bg-green-500', ring: 'ring-green-200' },
  email: { dot: 'bg-blue-500', ring: 'ring-blue-200' },
  meeting: { dot: 'bg-purple-500', ring: 'ring-purple-200' },
  note: { dot: 'bg-amber-500', ring: 'ring-amber-200' },
  deal: { dot: 'bg-emerald-500', ring: 'ring-emerald-200' },
  default: { dot: 'bg-gray-400', ring: 'ring-gray-200' },
};

const getActivityColor = (type) => {
  if (!type) return ACTIVITY_COLORS.default;
  const key = type.toLowerCase();
  return ACTIVITY_COLORS[key] || ACTIVITY_COLORS.default;
};

const SkeletonBlock = ({ className }) => (
  <div className={`animate-pulse bg-gray-200 rounded-lg ${className}`} />
);

const LoadingSkeleton = () => (
  <div className="space-y-6">
    {/* Header skeleton */}
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <SkeletonBlock className="w-10 h-10 rounded-full" />
        <div className="space-y-2">
          <SkeletonBlock className="w-64 h-7" />
          <SkeletonBlock className="w-40 h-4" />
        </div>
      </div>
      <div className="flex gap-2">
        <SkeletonBlock className="w-24 h-10 rounded-xl" />
        <SkeletonBlock className="w-24 h-10 rounded-xl" />
      </div>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white/80 backdrop-blur rounded-2xl border border-gray-100 p-6">
          <SkeletonBlock className="w-40 h-5 mb-4" />
          <div className="grid grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <SkeletonBlock key={i} className="h-16" />
            ))}
          </div>
        </div>
        <div className="bg-white/80 backdrop-blur rounded-2xl border border-gray-100 p-6">
          <SkeletonBlock className="w-24 h-5 mb-4" />
          <SkeletonBlock className="w-full h-24" />
        </div>
        <div className="bg-white/80 backdrop-blur rounded-2xl border border-gray-100 p-6">
          <SkeletonBlock className="w-40 h-5 mb-4" />
          {[...Array(3)].map((_, i) => (
            <SkeletonBlock key={i} className="w-full h-12 mb-3" />
          ))}
        </div>
      </div>
      <div className="space-y-6">
        <div className="bg-white/80 backdrop-blur rounded-2xl border border-gray-100 p-6">
          <SkeletonBlock className="w-32 h-5 mb-4" />
          {[...Array(4)].map((_, i) => (
            <SkeletonBlock key={i} className="w-full h-8 mb-3" />
          ))}
        </div>
      </div>
    </div>
  </div>
);

const GlassCard = ({ children, className = '' }) => (
  <div className={`bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-100 shadow-sm ${className}`}>
    {children}
  </div>
);

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
      title="Copy to clipboard"
    >
      {copied ? (
        <HiCheckCircle className="w-3.5 h-3.5 text-green-500" />
      ) : (
        <HiClipboardDocument className="w-3.5 h-3.5" />
      )}
    </button>
  );
};

const CustomerDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [notes, setNotes] = useState('');
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  const { data: customer, isLoading, isError, refetch } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => getCustomer(id),
    onSuccess: (data) => {
      setNotes(data?.notes || '');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateCustomer(id, data),
    onSuccess: () => {
      toast.success('Customer updated successfully');
      queryClient.invalidateQueries({ queryKey: ['customer', id] });
      setShowEditModal(false);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.detail || 'Failed to update customer');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteCustomer(id),
    onSuccess: () => {
      toast.success('Customer deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      navigate('/customers');
    },
    onError: (error) => {
      toast.error(error?.response?.data?.detail || 'Failed to delete customer');
    },
  });

  const handleSaveNotes = () => {
    updateMutation.mutate({ notes });
    setIsEditingNotes(false);
  };

  if (isLoading) return <LoadingSkeleton />;

  if (isError || !customer) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <GlassCard className="p-10 text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <HiExclamationTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load Customer</h2>
          <p className="text-sm text-gray-500 mb-6">
            Something went wrong while loading the customer details. Please try again.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => refetch()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-sm"
            >
              <HiArrowPath className="w-4 h-4" />
              Retry
            </button>
            <button
              onClick={() => navigate('/customers')}
              className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Back to Customers
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  const deals = customer.deals || [];
  const activities = customer.activities || [];
  const planColors = PLAN_COLORS[customer.plan] || PLAN_COLORS.basic;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/customers')}
            className="p-2.5 rounded-xl text-gray-500 hover:bg-white/80 hover:shadow-sm border border-transparent hover:border-gray-100 transition-all"
          >
            <HiArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <span className="text-xl font-bold text-white">
                {(customer.company_name || '?')[0].toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                {customer.company_name}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <HiUserCircle className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500">{customer.contact_person}</span>
                {customer.industry && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {customer.industry}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowEditModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-700 bg-white/80 backdrop-blur border border-gray-200 rounded-xl hover:bg-white hover:shadow-sm transition-all"
          >
            <HiPencilSquare className="w-4 h-4" />
            Edit
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-red-600 bg-red-50/80 backdrop-blur border border-red-100 rounded-xl hover:bg-red-50 hover:shadow-sm transition-all"
          >
            <HiTrash className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - 2/3 */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Info Card */}
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
              <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-blue-500 to-indigo-500" />
              Contact Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Email */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50/50 border border-blue-100/50">
                <div className="p-2.5 rounded-xl bg-blue-100">
                  <HiEnvelope className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium">Email</p>
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {customer.email || '--'}
                  </p>
                </div>
                {customer.email && <CopyButton text={customer.email} />}
              </div>

              {/* Phone */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-green-50/50 border border-green-100/50">
                <div className="p-2.5 rounded-xl bg-green-100">
                  <HiPhone className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium">Phone</p>
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {customer.phone || '--'}
                  </p>
                </div>
                {customer.phone && <CopyButton text={customer.phone} />}
              </div>

              {/* Address */}
              <div className="sm:col-span-2 flex items-start gap-3 p-3 rounded-xl bg-indigo-50/50 border border-indigo-100/50">
                <div className="p-2.5 rounded-xl bg-indigo-100">
                  <HiMapPin className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium">Address</p>
                  <p className="text-sm font-medium text-gray-900 whitespace-pre-wrap">
                    {customer.address || 'No address on file'}
                  </p>
                </div>
                {customer.address && <CopyButton text={customer.address} />}
              </div>
            </div>
          </GlassCard>

          {/* Notes Section */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-amber-400 to-orange-500" />
                Notes
              </h2>
              {!isEditingNotes ? (
                <button
                  onClick={() => {
                    setNotes(customer.notes || '');
                    setIsEditingNotes(true);
                  }}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  Edit Notes
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsEditingNotes(false)}
                    className="text-xs font-medium text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveNotes}
                    disabled={updateMutation.isPending}
                    className="text-xs font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-1.5 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50"
                  >
                    {updateMutation.isPending ? 'Saving...' : 'Save'}
                  </button>
                </div>
              )}
            </div>
            {isEditingNotes ? (
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={5}
                className="w-full px-4 py-3 text-sm text-gray-700 bg-white/60 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all resize-none placeholder-gray-400"
                placeholder="Add notes about this customer..."
              />
            ) : (
              <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed bg-gray-50/50 rounded-xl p-4 border border-gray-100/50 min-h-[80px]">
                {customer.notes || 'No notes added yet.'}
              </p>
            )}
          </GlassCard>

          {/* Activity Timeline */}
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
              <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-green-400 to-emerald-500" />
              Activity Timeline
            </h2>
            {activities.length === 0 ? (
              <div className="text-center py-10">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                  <HiClock className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">No activity recorded yet.</p>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-[17px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-gray-200 via-gray-200 to-transparent" />
                <div className="space-y-5">
                  {activities.map((activity, index) => {
                    const color = getActivityColor(activity.type);
                    return (
                      <div
                        key={activity.id || index}
                        className="relative flex items-start gap-4 pl-11"
                      >
                        <div
                          className={`absolute left-[10px] top-1.5 w-4 h-4 rounded-full ${color.dot} border-[3px] border-white ring-2 ${color.ring} transition-all`}
                        />
                        <div className="flex-1 min-w-0 p-3 rounded-xl bg-gray-50/50 border border-gray-100/50 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium text-gray-900">
                              {activity.description || activity.action || activity.type}
                            </p>
                            {activity.type && (
                              <span className="flex-shrink-0 text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md capitalize">
                                {activity.type}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 mt-1">
                            {activity.created_at
                              ? new Date(activity.created_at).toLocaleString()
                              : ''}
                            {activity.user && (
                              <span className="ml-1"> &middot; {activity.user}</span>
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </GlassCard>
        </div>

        {/* Right Column - 1/3 */}
        <div className="space-y-6">
          {/* Customer Summary Card */}
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
              <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-violet-400 to-purple-500" />
              Customer Summary
            </h2>
            <div className="space-y-4">
              {/* Plan Badge */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Plan</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize ${planColors.bg} ${planColors.text}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${planColors.dot}`} />
                  {customer.plan || 'No plan'}
                </span>
              </div>

              <div className="h-px bg-gray-100" />

              {/* Industry */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Industry</span>
                <span className="text-sm font-medium text-gray-900 capitalize flex items-center gap-1.5">
                  <HiBuildingOffice2 className="w-3.5 h-3.5 text-gray-400" />
                  {customer.industry || '--'}
                </span>
              </div>

              <div className="h-px bg-gray-100" />

              {/* Created */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Created</span>
                <span className="text-sm font-medium text-gray-900 flex items-center gap-1.5">
                  <HiCalendarDays className="w-3.5 h-3.5 text-gray-400" />
                  {customer.created_at
                    ? new Date(customer.created_at).toLocaleDateString()
                    : '--'}
                </span>
              </div>

              <div className="h-px bg-gray-100" />

              {/* Last Updated */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Updated</span>
                <span className="text-sm font-medium text-gray-900 flex items-center gap-1.5">
                  <HiClock className="w-3.5 h-3.5 text-gray-400" />
                  {customer.updated_at
                    ? new Date(customer.updated_at).toLocaleDateString()
                    : '--'}
                </span>
              </div>
            </div>
          </GlassCard>

          {/* Quick Actions */}
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-cyan-400 to-blue-500" />
              Quick Actions
            </h2>
            <div className="space-y-2">
              <button
                onClick={() => setShowEditModal(true)}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50/80 rounded-xl hover:bg-gray-100 border border-gray-100 transition-all group"
              >
                <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600 group-hover:bg-blue-200 transition-colors">
                  <HiPencilSquare className="w-4 h-4" />
                </div>
                <span className="flex-1 text-left">Edit Customer</span>
                <HiChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 bg-red-50/50 rounded-xl hover:bg-red-50 border border-red-100/50 transition-all group"
              >
                <div className="p-1.5 rounded-lg bg-red-100 text-red-600 group-hover:bg-red-200 transition-colors">
                  <HiTrash className="w-4 h-4" />
                </div>
                <span className="flex-1 text-left">Delete Customer</span>
                <HiChevronRight className="w-4 h-4 text-red-300 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </GlassCard>

          {/* Associated Deals Mini-list */}
          <GlassCard className="p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-emerald-400 to-green-500" />
              Associated Deals
              {deals.length > 0 && (
                <span className="ml-auto text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {deals.length}
                </span>
              )}
            </h2>
            {deals.length === 0 ? (
              <div className="text-center py-6">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-2">
                  <HiCurrencyDollar className="w-5 h-5 text-gray-400" />
                </div>
                <p className="text-xs text-gray-500">No deals yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {deals.slice(0, 5).map((deal) => (
                  <button
                    key={deal.id}
                    onClick={() => navigate(`/deals/${deal.id}`)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-gray-50/50 border border-gray-100/50 hover:bg-gray-50 hover:border-gray-200 transition-all text-left group"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {deal.name || deal.title}
                      </p>
                      <p className="text-xs text-gray-500 capitalize mt-0.5">
                        {deal.stage?.replace(/_/g, ' ') || 'No stage'}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-semibold text-emerald-600">
                        ${deal.value?.toLocaleString() || '0'}
                      </p>
                    </div>
                    <HiChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                  </button>
                ))}
                {deals.length > 5 && (
                  <p className="text-xs text-center text-gray-400 pt-1">
                    +{deals.length - 5} more deals
                  </p>
                )}
              </div>
            )}
          </GlassCard>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Customer"
        size="lg"
      >
        <CustomerForm
          customer={customer}
          onSubmit={(data) => updateMutation.mutate(data)}
          onCancel={() => setShowEditModal(false)}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Delete Customer"
        size="sm"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 p-4 bg-red-50 rounded-xl border border-red-100">
            <HiExclamationTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800">This action cannot be undone</p>
              <p className="text-sm text-red-600 mt-1">
                Are you sure you want to delete{' '}
                <strong>{customer.company_name}</strong>? All associated data will be permanently removed.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-red-700 rounded-xl hover:from-red-700 hover:to-red-800 transition-all disabled:opacity-50 shadow-sm"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete Customer'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CustomerDetailPage;
