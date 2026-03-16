import React, { useState, useCallback } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Sector,
} from 'recharts';

const SOURCE_COLORS = {
  website: '#3b82f6',
  referral: '#10b981',
  linkedin: '#6366f1',
  cold_call: '#f59e0b',
  advertisement: '#ec4899',
  other: '#94a3b8',
};

const COLOR_LIST = ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#ec4899', '#94a3b8'];

const getSourceColor = (source, index) => {
  const key = source?.toLowerCase().replace(/\s+/g, '_');
  return SOURCE_COLORS[key] || COLOR_LIST[index % COLOR_LIST.length];
};

const formatSourceLabel = (source) => {
  if (!source) return 'Other';
  return source
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    const total = item.payload?.totalLeads || 0;
    const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
    return (
      <div className="bg-white/90 backdrop-blur-lg shadow-lg rounded-xl border border-white/20 p-4">
        <div className="flex items-center gap-2 mb-1">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: item.payload?.fill || item.color }}
          />
          <p className="text-sm font-semibold text-gray-900">{item.name}</p>
        </div>
        <p className="text-sm text-gray-600 ml-[18px]">
          Count: <span className="font-semibold text-gray-900">{item.value}</span>
        </p>
        <p className="text-sm text-gray-600 ml-[18px]">
          Share: <span className="font-semibold text-gray-900">{percent}%</span>
        </p>
      </div>
    );
  }
  return null;
};

const renderActiveShape = (props) => {
  const {
    cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill,
  } = props;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 2}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.12))' }}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 2}
        outerRadius={innerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
    </g>
  );
};

const LeadSourceChart = ({ data = [] }) => {
  const [activeIndex, setActiveIndex] = useState(-1);

  const onPieEnter = useCallback((_, index) => {
    setActiveIndex(index);
  }, []);

  const onPieLeave = useCallback(() => {
    setActiveIndex(-1);
  }, []);

  const totalLeads = data.reduce((sum, item) => sum + (item.count || item.value || 0), 0);

  const chartData = data.map((item, index) => ({
    name: formatSourceLabel(item.source || item.name),
    value: item.count || item.value || 0,
    fill: getSourceColor(item.source || item.name, index),
    totalLeads,
  }));

  if (!chartData.length || totalLeads === 0) {
    return (
      <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Lead Sources</h3>
          <p className="text-sm text-gray-500 mt-0.5">Where your leads come from</p>
        </div>
        <div className="h-72 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
              </svg>
            </div>
            <p className="text-sm text-gray-400">No lead source data available</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6 animate-fade-in">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Lead Sources</h3>
        <p className="text-sm text-gray-500 mt-0.5">Where your leads come from</p>
      </div>
      <div className="h-64 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={3}
              dataKey="value"
              activeIndex={activeIndex}
              activeShape={renderActiveShape}
              onMouseEnter={onPieEnter}
              onMouseLeave={onPieLeave}
              isAnimationActive={true}
              animationDuration={800}
              animationEasing="ease-out"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.fill}
                  stroke="none"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            {/* Center text */}
            <text
              x="50%"
              y="47%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-gray-900"
              style={{ fontSize: '28px', fontWeight: 700 }}
            >
              {totalLeads.toLocaleString()}
            </text>
            <text
              x="50%"
              y="57%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-gray-400"
              style={{ fontSize: '12px', fontWeight: 500 }}
            >
              Total Leads
            </text>
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Custom horizontal pill legend */}
      <div className="flex flex-wrap justify-center gap-2 mt-4">
        {chartData.map((entry, index) => (
          <button
            key={`legend-${index}`}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-default ${
              activeIndex === index
                ? 'ring-2 ring-offset-1 shadow-sm'
                : 'hover:opacity-80'
            }`}
            style={{
              backgroundColor: `${entry.fill}15`,
              color: entry.fill,
              ...(activeIndex === index ? { ringColor: entry.fill } : {}),
            }}
            onMouseEnter={() => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(-1)}
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: entry.fill }}
            />
            {entry.name}
            <span className="opacity-70">({entry.value})</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default LeadSourceChart;
