import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { LEAD_STATUSES, LEAD_SOURCES } from '../../utils/constants';

const INITIAL_STATE = {
  name: '',
  company: '',
  email: '',
  phone: '',
  source: 'other',
  status: 'new',
  notes: '',
  company_size: '',
  industry: '',
  engagement_level: 50,
  assigned_to: '',
};

const LeadForm = ({ lead, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState(() => {
    if (lead) {
      return {
        name: lead.name || '',
        company: lead.company || '',
        email: lead.email || '',
        phone: lead.phone || '',
        source: lead.source || 'other',
        status: lead.status || 'new',
        notes: lead.notes || '',
        company_size: lead.company_size || '',
        industry: lead.industry || '',
        engagement_level: lead.engagement_level || 50,
        assigned_to: lead.assigned_to || '',
      };
    }
    return { ...INITIAL_STATE };
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    const payload = { ...formData };
    if (payload.assigned_to === '') {
      delete payload.assigned_to;
    } else {
      payload.assigned_to = Number(payload.assigned_to) || undefined;
    }
    payload.engagement_level = String(payload.engagement_level);

    onSubmit(payload);
  };

  const inputClasses = (field) =>
    `w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
      errors[field]
        ? 'border-red-300 bg-red-50'
        : 'border-secondary-200 bg-white'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-1">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={inputClasses('name')}
            placeholder="John Doe"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-500">{errors.name}</p>
          )}
        </div>

        {/* Company */}
        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-1">
            Company
          </label>
          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={handleChange}
            className={inputClasses('company')}
            placeholder="Acme Inc."
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-1">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={inputClasses('email')}
            placeholder="john@example.com"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-500">{errors.email}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-1">
            Phone
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className={inputClasses('phone')}
            placeholder="+1 (555) 123-4567"
          />
        </div>

        {/* Source */}
        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-1">
            Source
          </label>
          <select
            name="source"
            value={formData.source}
            onChange={handleChange}
            className={inputClasses('source')}
          >
            {LEAD_SOURCES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-1">
            Status
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className={inputClasses('status')}
          >
            {LEAD_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* Industry */}
        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-1">
            Industry
          </label>
          <input
            type="text"
            name="industry"
            value={formData.industry}
            onChange={handleChange}
            className={inputClasses('industry')}
            placeholder="Technology"
          />
        </div>

        {/* Company Size */}
        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-1">
            Company Size
          </label>
          <input
            type="text"
            name="company_size"
            value={formData.company_size}
            onChange={handleChange}
            className={inputClasses('company_size')}
            placeholder="50-100"
          />
        </div>

        {/* Assigned To */}
        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-1">
            Assigned To (User ID)
          </label>
          <input
            type="text"
            name="assigned_to"
            value={formData.assigned_to}
            onChange={handleChange}
            className={inputClasses('assigned_to')}
            placeholder="Enter user ID"
          />
        </div>
      </div>

      {/* Engagement Level */}
      <div>
        <label className="block text-sm font-medium text-secondary-700 mb-1">
          Engagement Level: {formData.engagement_level}%
        </label>
        <input
          type="range"
          name="engagement_level"
          min="0"
          max="100"
          value={formData.engagement_level}
          onChange={handleChange}
          className="w-full h-2 bg-secondary-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
        <div className="flex justify-between text-xs text-secondary-400 mt-1">
          <span>Low</span>
          <span>Medium</span>
          <span>High</span>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-secondary-700 mb-1">
          Notes
        </label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={3}
          className={inputClasses('notes')}
          placeholder="Additional notes about this lead..."
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-secondary-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-secondary-700 bg-white border border-secondary-300 rounded-lg hover:bg-secondary-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {lead ? 'Update Lead' : 'Create Lead'}
        </button>
      </div>
    </form>
  );
};

export default LeadForm;
