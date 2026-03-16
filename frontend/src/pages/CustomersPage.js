import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HiPlus,
  HiMagnifyingGlass,
  HiChevronLeft,
  HiChevronRight,
  HiFunnel,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { getCustomers, createCustomer } from '../services/customers';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import CustomerForm from '../components/customers/CustomerForm';

const PAGE_SIZE = 10;

const PLAN_COLORS = {
  basic: { bg: 'bg-gray-100', text: 'text-gray-700' },
  pro: { bg: 'bg-blue-100', text: 'text-blue-700' },
  enterprise: { bg: 'bg-purple-100', text: 'text-purple-700' },
};

const CustomersPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const queryParams = {
    skip: (page - 1) * PAGE_SIZE,
    limit: PAGE_SIZE,
    ...(search && { search }),
    ...(industryFilter && { industry: industryFilter }),
  };

  const { data, isLoading } = useQuery({
    queryKey: ['customers', queryParams],
    queryFn: () => getCustomers(queryParams),
    keepPreviousData: true,
  });

  const createMutation = useMutation({
    mutationFn: createCustomer,
    onSuccess: () => {
      toast.success('Customer created successfully');
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      setShowAddModal(false);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.detail || 'Failed to create customer');
    },
  });

  const customers = Array.isArray(data) ? data : data?.items || data?.customers || [];
  const totalCount = data?.total || data?.count || customers.length;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  // Extract unique industries from data for the filter dropdown
  const industries = [
    ...new Set(customers.map((c) => c.industry).filter(Boolean)),
  ];

  const columns = [
    { key: 'company_name', label: 'Company' },
    { key: 'contact_person', label: 'Contact Person' },
    {
      key: 'email',
      label: 'Email',
      render: (value) => (
        <span className="text-secondary-600">{value || '—'}</span>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (value) => (
        <span className="text-secondary-600">{value || '—'}</span>
      ),
    },
    {
      key: 'industry',
      label: 'Industry',
      render: (value) => (
        <span className="capitalize text-secondary-700">{value || '—'}</span>
      ),
    },
    {
      key: 'plan',
      label: 'Plan',
      render: (value) => {
        if (!value) return <span className="text-secondary-400">—</span>;
        const colors = PLAN_COLORS[value] || PLAN_COLORS.basic;
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${colors.bg} ${colors.text}`}
          >
            {value}
          </span>
        );
      },
    },
  ];

  const handleRowClick = (row) => {
    navigate(`/customers/${row.id}`);
  };

  const handleAddSubmit = (formData) => {
    createMutation.mutate(formData);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleIndustryChange = (e) => {
    setIndustryFilter(e.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your customer relationships
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          <HiPlus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-secondary-200 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <HiMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={handleSearchChange}
              className="w-full pl-9 pr-4 py-2 text-sm border border-secondary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center gap-2">
            <HiFunnel className="w-4 h-4 text-secondary-400 hidden sm:block" />
            <select
              value={industryFilter}
              onChange={handleIndustryChange}
              className="px-3 py-2 text-sm border border-secondary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">All Industries</option>
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl border border-secondary-200 overflow-hidden">
        <DataTable
          columns={columns}
          data={customers}
          onRowClick={handleRowClick}
          loading={isLoading}
          emptyMessage="No customers found. Add your first customer to get started."
        />

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-secondary-200">
            <p className="text-sm text-secondary-600">
              Showing {(page - 1) * PAGE_SIZE + 1} to{' '}
              {Math.min(page * PAGE_SIZE, totalCount)} of {totalCount} customers
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-secondary-200 text-secondary-600 hover:bg-secondary-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <HiChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-secondary-600 min-w-[80px] text-center">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg border border-secondary-200 text-secondary-600 hover:bg-secondary-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <HiChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Customer Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Customer"
        size="lg"
      >
        <CustomerForm
          onSubmit={handleAddSubmit}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>
    </div>
  );
};

export default CustomersPage;
