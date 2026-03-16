import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HiCog6Tooth,
  HiPlus,
  HiBolt,
  HiPlay,
  HiPause,
  HiPencilSquare,
  HiTrash,
  HiCalendarDays,
  HiCheckCircle,
  HiXCircle,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { getAutomations, createAutomation, updateAutomation, deleteAutomation } from '../services/automations';
import Modal from '../components/common/Modal';

const TRIGGER_TYPES = [
  { value: 'lead_score_above', label: 'Lead Score Above' },
  { value: 'lead_status_change', label: 'Lead Status Change' },
  { value: 'deal_stage_change', label: 'Deal Stage Change' },
  { value: 'task_overdue', label: 'Task Overdue' },
  { value: 'no_contact_days', label: 'No Contact Days' },
];

const ACTION_TYPES = [
  { value: 'assign_to', label: 'Assign To' },
  { value: 'change_status', label: 'Change Status' },
  { value: 'create_task', label: 'Create Task' },
  { value: 'send_notification', label: 'Send Notification' },
];

const TRIGGER_COLORS = {
  lead_score_above: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  lead_status_change: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  deal_stage_change: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  task_overdue: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  no_contact_days: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
};

const ACTION_COLORS = {
  assign_to: { bg: 'bg-indigo-50', text: 'text-indigo-700' },
  change_status: { bg: 'bg-green-50', text: 'text-green-700' },
  create_task: { bg: 'bg-orange-50', text: 'text-orange-700' },
  send_notification: { bg: 'bg-pink-50', text: 'text-pink-700' },
};

const STATUS_OPTIONS = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];

const getTriggerLabel = (rule) => {
  const triggerType = rule.trigger_type || rule.triggerType;
  const triggerConfig = rule.trigger_config || rule.triggerConfig || {};
  switch (triggerType) {
    case 'lead_score_above':
      return `Lead Score > ${triggerConfig.threshold || '?'}`;
    case 'lead_status_change':
      return `Status -> ${triggerConfig.to_status || triggerConfig.status || '?'}`;
    case 'deal_stage_change':
      return `Deal Stage -> ${triggerConfig.to_stage || triggerConfig.stage || '?'}`;
    case 'task_overdue':
      return 'Task Overdue';
    case 'no_contact_days':
      return `No Contact ${triggerConfig.days || '?'} Days`;
    default:
      return triggerType || 'Unknown';
  }
};

const getActionLabel = (rule) => {
  const actionType = rule.action_type || rule.actionType;
  const actionConfig = rule.action_config || rule.actionConfig || {};
  switch (actionType) {
    case 'assign_to':
      return `Assign to User ${actionConfig.user_id || actionConfig.userId || '?'}`;
    case 'change_status':
      return `Set Status: ${actionConfig.status || '?'}`;
    case 'create_task':
      return `Create Task: ${actionConfig.title || 'New Task'}`;
    case 'send_notification':
      return `Notify: ${actionConfig.message || 'Alert'}`;
    default:
      return actionType || 'Unknown';
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const initialFormState = {
  rule_name: '',
  description: '',
  trigger_type: 'lead_score_above',
  trigger_config: {},
  action_type: 'assign_to',
  action_config: {},
  is_active: true,
};

const AutomationsPage = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [formData, setFormData] = useState(initialFormState);

  const { data: automations = [], isLoading, isError } = useQuery({
    queryKey: ['automations'],
    queryFn: getAutomations,
  });

  const allRules = useMemo(() => {
    return Array.isArray(automations) ? automations : automations?.items || automations?.data || [];
  }, [automations]);

  const summaryStats = useMemo(() => {
    const total = allRules.length;
    const active = allRules.filter((r) => r.is_active).length;
    const triggersToday = allRules.reduce((sum, r) => sum + (r.triggers_today || 0), 0);
    return { total, active, triggersToday };
  }, [allRules]);

  const createMutation = useMutation({
    mutationFn: createAutomation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automations'] });
      closeModal();
      toast.success('Automation rule created successfully');
    },
    onError: () => toast.error('Failed to create automation rule'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateAutomation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automations'] });
      closeModal();
      toast.success('Automation rule updated successfully');
    },
    onError: () => toast.error('Failed to update automation rule'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAutomation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automations'] });
      toast.success('Automation rule deleted');
    },
    onError: () => toast.error('Failed to delete automation rule'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }) => updateAutomation(id, { is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automations'] });
      toast.success('Rule status updated');
    },
    onError: () => toast.error('Failed to update rule status'),
  });

  const closeModal = () => {
    setShowModal(false);
    setEditingRule(null);
    setFormData(initialFormState);
  };

  const openCreateModal = () => {
    setEditingRule(null);
    setFormData(initialFormState);
    setShowModal(true);
  };

  const openEditModal = (rule) => {
    setEditingRule(rule);
    setFormData({
      rule_name: rule.rule_name || '',
      description: rule.description || '',
      trigger_type: rule.trigger_type || 'lead_score_above',
      trigger_config: rule.trigger_config || {},
      action_type: rule.action_type || 'assign_to',
      action_config: rule.action_config || {},
      is_active: rule.is_active ?? true,
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingRule) {
      updateMutation.mutate({ id: editingRule.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (rule) => {
    if (window.confirm(`Delete rule "${rule.rule_name}"?`)) {
      deleteMutation.mutate(rule.id);
    }
  };

  const renderTriggerConfig = () => {
    switch (formData.trigger_type) {
      case 'lead_score_above':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Score Threshold</label>
            <input
              type="number"
              value={formData.trigger_config.threshold || ''}
              onChange={(e) => setFormData({ ...formData, trigger_config: { threshold: parseInt(e.target.value) || 0 } })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="e.g. 80"
            />
          </div>
        );
      case 'lead_status_change':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To Status</label>
            <select
              value={formData.trigger_config.to_status || ''}
              onChange={(e) => setFormData({ ...formData, trigger_config: { to_status: e.target.value } })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            >
              <option value="">Select status</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
        );
      case 'deal_stage_change':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To Stage</label>
            <select
              value={formData.trigger_config.to_stage || ''}
              onChange={(e) => setFormData({ ...formData, trigger_config: { to_stage: e.target.value } })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            >
              <option value="">Select stage</option>
              {['qualification', 'proposal', 'negotiation', 'closed_won', 'closed_lost'].map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}</option>
              ))}
            </select>
          </div>
        );
      case 'task_overdue':
        return (
          <p className="text-sm text-gray-500 italic">No additional configuration needed. Triggers when any task becomes overdue.</p>
        );
      case 'no_contact_days':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Days Without Contact</label>
            <input
              type="number"
              value={formData.trigger_config.days || ''}
              onChange={(e) => setFormData({ ...formData, trigger_config: { days: parseInt(e.target.value) || 0 } })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="e.g. 7"
            />
          </div>
        );
      default:
        return null;
    }
  };

  const renderActionConfig = () => {
    switch (formData.action_type) {
      case 'assign_to':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assign to User ID</label>
            <input
              type="number"
              value={formData.action_config.user_id || ''}
              onChange={(e) => setFormData({ ...formData, action_config: { user_id: parseInt(e.target.value) || 0 } })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="User ID"
            />
          </div>
        );
      case 'change_status':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Status</label>
            <select
              value={formData.action_config.status || ''}
              onChange={(e) => setFormData({ ...formData, action_config: { status: e.target.value } })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            >
              <option value="">Select status</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
        );
      case 'create_task':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
            <input
              type="text"
              value={formData.action_config.title || ''}
              onChange={(e) => setFormData({ ...formData, action_config: { title: e.target.value } })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="Follow up with lead"
            />
          </div>
        );
      case 'send_notification':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notification Message</label>
            <input
              type="text"
              value={formData.action_config.message || ''}
              onChange={(e) => setFormData({ ...formData, action_config: { message: e.target.value } })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="High-value lead needs attention"
            />
          </div>
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading automation rules...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-2">Failed to load automation rules.</p>
          <p className="text-gray-400 text-sm">Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <HiCog6Tooth className="w-7 h-7" />
              Workflow Automation
            </h1>
            <p className="text-indigo-100 text-sm mt-1">
              Create rules to automate repetitive tasks and workflows
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center px-5 py-2.5 bg-white/20 backdrop-blur-sm text-white text-sm font-semibold rounded-xl hover:bg-white/30 transition-all border border-white/25 shadow-sm"
          >
            <HiPlus className="w-4 h-4 mr-2" />
            Create Rule
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Rules</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{summaryStats.total}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
              <HiCog6Tooth className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Active Rules</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{summaryStats.active}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
              <HiCheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Triggers Today</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">{summaryStats.triggersToday}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center">
              <HiBolt className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Rules Cards */}
      {allRules.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <HiCog6Tooth className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No automation rules yet</p>
          <p className="text-gray-400 text-sm mt-1">Create your first rule to start automating workflows</p>
          <button
            onClick={openCreateModal}
            className="mt-4 inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <HiPlus className="w-4 h-4 mr-1.5" />
            Create Rule
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {allRules.map((rule) => {
            const triggerType = rule.trigger_type || rule.triggerType;
            const actionType = rule.action_type || rule.actionType;
            const triggerColor = TRIGGER_COLORS[triggerType] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
            const actionColor = ACTION_COLORS[actionType] || { bg: 'bg-gray-50', text: 'text-gray-700' };

            return (
              <div
                key={rule.id}
                className={`group bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-1 overflow-hidden ${
                  rule.is_active ? 'border-t-4 border-t-green-500' : 'border-t-4 border-t-gray-300'
                }`}
              >
                <div className="p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-base font-bold text-gray-900 truncate mr-3">
                      {rule.rule_name}
                    </h3>
                    {/* Toggle Switch */}
                    <button
                      onClick={() => toggleMutation.mutate({ id: rule.id, is_active: !rule.is_active })}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        rule.is_active ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          rule.is_active ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Description */}
                  {rule.description && (
                    <p className="text-sm text-gray-500 mb-4 line-clamp-2">{rule.description}</p>
                  )}

                  {/* Trigger Badge */}
                  <div className="mb-3">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Trigger</span>
                    <div className="mt-1">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${triggerColor.bg} ${triggerColor.text}`}>
                        <HiBolt className="w-3.5 h-3.5 mr-1" />
                        {getTriggerLabel(rule)}
                      </span>
                    </div>
                  </div>

                  {/* Action Badge */}
                  <div className="mb-4">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Action</span>
                    <div className="mt-1">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${actionColor.bg} ${actionColor.text}`}>
                        <HiPlay className="w-3.5 h-3.5 mr-1" />
                        {getActionLabel(rule)}
                      </span>
                    </div>
                  </div>

                  {/* Status & Date */}
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <span className={`inline-flex items-center gap-1 ${rule.is_active ? 'text-green-600' : 'text-gray-400'}`}>
                      {rule.is_active ? <HiCheckCircle className="w-4 h-4" /> : <HiXCircle className="w-4 h-4" />}
                      {rule.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <span className="flex items-center">
                      <HiCalendarDays className="w-3.5 h-3.5 mr-1 text-gray-400" />
                      {formatDate(rule.created_at)}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-3 border-t border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={() => openEditModal(rule)}
                      className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      <HiPencilSquare className="w-3.5 h-3.5 mr-1.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(rule)}
                      className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <HiTrash className="w-3.5 h-3.5 mr-1.5" />
                      Delete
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
        onClose={closeModal}
        title={editingRule ? 'Edit Automation Rule' : 'Create Automation Rule'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Rule Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rule Name</label>
            <input
              type="text"
              required
              value={formData.rule_name}
              onChange={(e) => setFormData({ ...formData, rule_name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="e.g. Auto-assign high-value leads"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
              placeholder="Describe what this rule does..."
            />
          </div>

          {/* Trigger Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Trigger Type</label>
            <select
              value={formData.trigger_type}
              onChange={(e) => setFormData({ ...formData, trigger_type: e.target.value, trigger_config: {} })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            >
              {TRIGGER_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* Dynamic Trigger Config */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Trigger Configuration</p>
            {renderTriggerConfig()}
          </div>

          {/* Action Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Action Type</label>
            <select
              value={formData.action_type}
              onChange={(e) => setFormData({ ...formData, action_type: e.target.value, action_config: {} })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            >
              {ACTION_TYPES.map((a) => (
                <option key={a.value} value={a.value}>{a.label}</option>
              ))}
            </select>
          </div>

          {/* Dynamic Action Config */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Action Configuration</p>
            {renderActionConfig()}
          </div>

          {/* Active Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
              Active (rule will execute when triggered)
            </label>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-sm disabled:opacity-50"
            >
              {createMutation.isPending || updateMutation.isPending ? 'Saving...' : editingRule ? 'Update Rule' : 'Create Rule'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AutomationsPage;
