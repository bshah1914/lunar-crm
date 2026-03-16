import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getRevenueChart } from '../../services/dashboard';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 backdrop-blur-lg shadow-lg rounded-xl border border-white/20 p-4">
        <p className="text-sm font-semibold text-gray-900 mb-1">{label}</p>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
          <p className="text-sm text-gray-600">
            Revenue: <span className="font-semibold text-gray-900">${payload[0].value?.toLocaleString()}</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

const LoadingSkeleton = () => (
  <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
    <div className="flex items-center justify-between mb-6">
      <div>
        <div className="h-5 w-40 bg-gray-200 rounded-lg animate-pulse" />
        <div className="h-3 w-56 bg-gray-100 rounded-lg animate-pulse mt-2" />
      </div>
      <div className="flex gap-1">
        <div className="h-8 w-10 bg-gray-100 rounded-lg animate-pulse" />
        <div className="h-8 w-10 bg-gray-100 rounded-lg animate-pulse" />
        <div className="h-8 w-10 bg-gray-100 rounded-lg animate-pulse" />
      </div>
    </div>
    <div className="h-72 bg-gray-50 rounded-xl animate-pulse flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
        <span className="text-xs text-gray-400">Loading chart data...</span>
      </div>
    </div>
  </div>
);

const PERIOD_OPTIONS = [
  { label: '6M', value: '6m' },
  { label: '1Y', value: '1y' },
  { label: 'All', value: 'all' },
];

const RevenueChart = () => {
  const [period, setPeriod] = useState('1y');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['revenueChart', period],
    queryFn: () => getRevenueChart(period),
  });

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (isError) {
    return (
      <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Revenue Overview</h3>
            <p className="text-sm text-gray-500 mt-0.5">Monthly revenue performance</p>
          </div>
        </div>
        <div className="h-72 flex items-center justify-center text-red-400 bg-red-50/50 rounded-xl">
          <div className="text-center">
            <p className="text-sm font-medium">Failed to load revenue data</p>
            <p className="text-xs text-red-300 mt-1">Please try again later</p>
          </div>
        </div>
      </div>
    );
  }

  const chartData = data || [];

  return (
    <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Revenue Overview</h3>
          <p className="text-sm text-gray-500 mt-0.5">Monthly revenue performance</p>
        </div>
        <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setPeriod(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 ${
                period === opt.value
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.25} />
                <stop offset="50%" stopColor="#3B82F6" stopOpacity={0.08} />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 6"
              stroke="#E5E7EB"
              strokeOpacity={0.5}
              vertical={false}
            />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: '#9CA3AF' }}
              axisLine={false}
              tickLine={false}
              tickMargin={8}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#9CA3AF' }}
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: '#3B82F6', strokeWidth: 1, strokeDasharray: '4 4', strokeOpacity: 0.4 }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#3B82F6"
              strokeWidth={2.5}
              fill="url(#revenueGradient)"
              isAnimationActive={true}
              animationDuration={1200}
              animationEasing="ease-out"
              dot={false}
              activeDot={{
                r: 5,
                fill: '#3B82F6',
                stroke: '#fff',
                strokeWidth: 2,
                filter: 'drop-shadow(0 2px 4px rgba(59,130,246,0.3))',
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default RevenueChart;
