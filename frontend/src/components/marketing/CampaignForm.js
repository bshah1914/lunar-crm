import React, { useState, useEffect } from 'react';

const CHANNEL_OPTIONS = [
  { value: 'email', label: 'Email' },
  { value: 'social', label: 'Social Media' },
  { value: 'ppc', label: 'PPC' },
  { value: 'content', label: 'Content' },
  { value: 'referral', label: 'Referral' },
];

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
];

const CampaignForm = ({ campaign, onSubmit, onCancel, isLoading }) => {
  const isEdit = !!campaign;

  const [formData, setFormData] = useState({
    campaign_name: '',
    channel: 'email',
    budget: '',
    status: 'draft',
    start_date: '',
    end_date: '',
    leads_generated: '',
    conversion_rate: '',
  });

  useEffect(() => {
    if (campaign) {
      setFormData({
        campaign_name: campaign.campaign_name || '',
        channel: campaign.channel || 'email',
        budget: campaign.budget || '',
        status: campaign.status || 'draft',
        start_date: campaign.start_date ? campaign.start_date.split('T')[0] : '',
        end_date: campaign.end_date ? campaign.end_date.split('T')[0] : '',
        leads_generated: campaign.leads_generated ?? '',
        conversion_rate: campaign.conversion_rate ?? '',
      });
    }
  }, [campaign]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      campaign_name: formData.campaign_name,
      channel: formData.channel,
      budget: parseFloat(formData.budget) || 0,
      status: formData.status,
      start_date: formData.start_date || null,
      end_date: formData.end_date || null,
    };
    if (isEdit) {
      if (formData.leads_generated !== '') {
        payload.leads_generated = parseInt(formData.leads_generated) || 0;
      }
      if (formData.conversion_rate !== '') {
        payload.conversion_rate = parseFloat(formData.conversion_rate) || 0;
      }
    }
    onSubmit(payload);
  };

  const inputClass =
    'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Campaign Name *</label>
        <input
          type="text"
          name="campaign_name"
          value={formData.campaign_name}
          onChange={handleChange}
          required
          className={inputClass}
          placeholder="Campaign name"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Channel</label>
          <select
            name="channel"
            value={formData.channel}
            onChange={handleChange}
            className={inputClass}
          >
            {CHANNEL_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className={inputClass}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Budget ($)</label>
        <input
          type="number"
          name="budget"
          value={formData.budget}
          onChange={handleChange}
          min="0"
          step="0.01"
          className={inputClass}
          placeholder="0.00"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
          <input
            type="date"
            name="start_date"
            value={formData.start_date}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
          <input
            type="date"
            name="end_date"
            value={formData.end_date}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      </div>

      {isEdit && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Leads Generated</label>
            <input
              type="number"
              name="leads_generated"
              value={formData.leads_generated}
              onChange={handleChange}
              min="0"
              className={inputClass}
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Conversion Rate (%)
            </label>
            <input
              type="number"
              name="conversion_rate"
              value={formData.conversion_rate}
              onChange={handleChange}
              min="0"
              max="100"
              step="0.1"
              className={inputClass}
              placeholder="0.0"
            />
          </div>
        </div>
      )}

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
          {isLoading ? 'Saving...' : isEdit ? 'Update Campaign' : 'Create Campaign'}
        </button>
      </div>
    </form>
  );
};

export default CampaignForm;
