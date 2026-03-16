import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from 'recharts';
import { getPipelineChart } from '../../services/dashboard';

const STAGE_COLORS = {
  Lead: '#3B82F6',
  Qualification: '#6366F1',
  Proposal: '#8B5CF6',
  Negotiation: '#F59E0B',
  Won: '#10B981',
  Lost: '#EF4444',
};

const STAGE_COLOR_LIST = ['#3B82F6', '#6366F1', '#8B5CF6', '#F59E0B', '#10B981', '#EF4444'];

const getStageColor = (stage, index) => {
  return STAGE_COLORS[stage] || STAGE_COLOR_LIST[index % STAGE_COLOR_LIST.length];
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    const color = getStageColor(item.stage, 0);
    return (
      <div className="bg-white/90 backdrop-blur-lg shadow-lg rounded-xl border border-white/20 p-4">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
          <p className="text-sm font-semibold text-gray-900">{item.stage}</p>
        </div>
        <p className="text-sm text-gray-600 ml-[18px]">
          Deals: <span className="font-semibold text-gray-900">{item.count}</span>
        </p>
        {item.value !== undefined && (
          <p className="text-sm text-gray-600 ml-[18px]">
            Value: <span className="font-semibold text-gray-900">${item.value?.toLocaleString()}</span>
          </p>
        )}
      </div>
    );
  }
  return null;
};

const LoadingSkeleton = () => (
  <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
    <div className="mb-6">
      <div className="h-5 w-36 bg-gray-200 rounded-lg animate-pulse" />
      <div className="h-3 w-52 bg-gray-100 rounded-lg animate-pulse mt-2" />
    </div>
    <div className="h-72 flex flex-col justify-center gap-4 px-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <div className="h-3 w-20 bg-gray-100 rounded animate-pulse" />
          <div
            className="h-7 bg-gray-100 rounded-lg animate-pulse"
            style={{ width: `${70 - i * 12}%` }}
          />
        </div>
      ))}
    </div>
  </div>
);

const PipelineChart = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['pipelineChart'],
    queryFn: getPipelineChart,
  });

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (isError) {
    return (
      <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Pipeline Overview</h3>
          <p className="text-sm text-gray-500 mt-0.5">Deal stages breakdown</p>
        </div>
        <div className="h-72 flex items-center justify-center text-red-400 bg-red-50/50 rounded-xl">
          <div className="text-center">
            <p className="text-sm font-medium">Failed to load pipeline data</p>
            <p className="text-xs text-red-300 mt-1">Please try again later</p>
          </div>
        </div>
      </div>
    );
  }

  const chartData = data || [];

  return (
    <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Pipeline Overview</h3>
        <p className="text-sm text-gray-500 mt-0.5">Deal stages breakdown</p>
      </div>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 40, left: 80, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 6"
              stroke="#E5E7EB"
              strokeOpacity={0.5}
              horizontal={false}
            />
            <XAxis
              type="number"
              tick={{ fontSize: 12, fill: '#9CA3AF' }}
              axisLine={false}
              tickLine={false}
              tickMargin={8}
            />
            <YAxis
              type="category"
              dataKey="stage"
              tick={{ fontSize: 13, fill: '#6B7280', fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              width={75}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: '#F3F4F6', radius: 6, fillOpacity: 0.5 }}
            />
            <Bar
              dataKey="count"
              radius={[4, 8, 8, 4]}
              barSize={28}
              isAnimationActive={true}
              animationDuration={1000}
              animationEasing="ease-out"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getStageColor(entry.stage, index)} />
              ))}
              <LabelList
                dataKey="count"
                position="right"
                style={{ fontSize: 12, fill: '#6B7280', fontWeight: 600 }}
                offset={8}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PipelineChart;
