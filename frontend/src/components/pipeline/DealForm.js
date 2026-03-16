import React, { useState, useEffect } from 'react';

const STAGE_OPTIONS = [
  { value: 'lead', label: 'Lead' },
  { value: 'qualification', label: 'Qualification' },
  { value: 'proposal', label: 'Proposal' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'closed_won', label: 'Closed Won' },
  { value: 'closed_lost', label: 'Closed Lost' },
];

const DealForm = ({ deal, onSubmit, onCancel, isLoading }) => {
  const [formData, setFormData] = useState({
    title: '',
    value: '',
    stage: 'lead',
    customer_id: '',
    lead_id: '',
    expected_close_date: '',
    notes: '',
  });

  useEffect(() => {
    if (deal) {
      setFormData({
        title: deal.title || '',
        value: deal.value || '',
        stage: deal.stage || 'lead',
        customer_id: deal.customer_id || '',
        lead_id: deal.lead_id || '',
        expected_close_date: deal.expected_close_date
          ? deal.expected_close_date.split('T')[0]
          : '',
        notes: deal.notes || '',
      });
    }
  }, [deal]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      value: parseFloat(formData.value) || 0,
      customer_id: formData.customer_id ? parseInt(formData.customer_id) : null,
      lead_id: formData.lead_id ? parseInt(formData.lead_id) : null,
      expected_close_date: formData.expected_close_date || null,
      notes: formData.notes || null,
    };
    onSubmit(payload);
  };

  const inputClass =
    'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          className={inputClass}
          placeholder="Deal title"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Value ($) *</label>
          <input
            type="number"
            name="value"
            value={formData.value}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            className={inputClass}
            placeholder="0.00"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Stage</label>
          <select
            name="stage"
            value={formData.stage}
            onChange={handleChange}
            className={inputClass}
          >
            {STAGE_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Customer ID</label>
          <input
            type="number"
            name="customer_id"
            value={formData.customer_id}
            onChange={handleChange}
            className={inputClass}
            placeholder="Optional"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Lead ID</label>
          <input
            type="number"
            name="lead_id"
            value={formData.lead_id}
            onChange={handleChange}
            className={inputClass}
            placeholder="Optional"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Expected Close Date</label>
        <input
          type="date"
          name="expected_close_date"
          value={formData.expected_close_date}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={3}
          className={inputClass}
          placeholder="Additional notes..."
        />
      </div>

      <div className="flex justify-end space-x-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isLoading ? 'Saving...' : deal ? 'Update Deal' : 'Create Deal'}
        </button>
      </div>
    </form>
  );
};

export default DealForm;
