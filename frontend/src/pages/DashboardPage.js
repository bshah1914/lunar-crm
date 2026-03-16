import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  HiUsers,
  HiArrowTrendingUp,
  HiCurrencyDollar,
  HiBriefcase,
  HiArrowUp,
  HiArrowDown,
  HiPlus,
  HiRocketLaunch,
  HiClipboardDocumentCheck,
  HiSparkles,
  HiCalendarDays,
  HiStar,
  HiBolt,
  HiChevronRight,
  HiArrowPath,
} from 'react-icons/hi2';
import { getStats } from '../services/dashboard';
import { useAuth } from '../hooks/useAuth';
import RevenueChart from '../components/dashboard/RevenueChart';
import PipelineChart from '../components/dashboard/PipelineChart';
import LeadSourceChart from '../components/dashboard/LeadSourceChart';
import RecentActivity from '../components/dashboard/RecentActivity';
import TasksDueToday from '../components/dashboard/TasksDueToday';

/* ─── Helpers ─── */

const formatCurrency = (value) => {
  if (value == null || value === 0) return '$0';
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
  return `$${Number(value).toLocaleString()}`;
};

const formatNumber = (v) => (v == null ? '0' : v.toLocaleString());

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const dateStr = () =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

const getUserFirstName = (user) => {
  if (user?.full_name) return user.full_name.split(' ')[0];
  if (user?.name) return user.name.split(' ')[0];
  if (user?.email) return user.email.split('@')[0];
  return 'there';
};

/* ─── Smooth Sparkline SVG ─── */

const Sparkline = ({ color = 'rgba(255,255,255,0.5)' }) => {
  const pts = [2, 5, 3, 7, 4, 8, 6, 10, 7, 12, 9, 11];
  const w = 80, h = 28, pad = 2;
  const max = Math.max(...pts), min = Math.min(...pts);
  const range = max - min || 1;
  const stepX = w / (pts.length - 1);

  const toY = (v) => h - pad - ((v - min) / range) * (h - pad * 2);

  // Build smooth cubic bezier
  let d = `M0,${toY(pts[0])}`;
  for (let i = 1; i < pts.length; i++) {
    const x0 = (i - 1) * stepX, y0 = toY(pts[i - 1]);
    const x1 = i * stepX, y1 = toY(pts[i]);
    const cpx = (x0 + x1) / 2;
    d += ` C${cpx},${y0} ${cpx},${y1} ${x1},${y1}`;
  }

  const areaD = `${d} L${w},${h} L0,${h} Z`;
  const id = `sp-${color.replace(/[^a-z0-9]/gi, '')}`;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="opacity-60">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

/* ─── Stat Card ─── */

const StatCard = ({ title, value, subtitle, icon: Icon, gradient, iconBg }) => (
  <div className={`relative overflow-hidden rounded-2xl p-5 ${gradient} text-white group hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300`}>
    {/* Decorative shapes */}
    <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/[0.07]" />
    <div className="absolute -bottom-6 -left-6 w-20 h-20 rounded-full bg-white/[0.05]" />
    <div className="absolute top-1/2 right-0 w-12 h-12 rounded-full bg-white/[0.04]" />

    <div className="relative z-10">
      <div className="flex items-start justify-between mb-6">
        <div className={`w-10 h-10 ${iconBg || 'bg-white/20'} rounded-xl flex items-center justify-center backdrop-blur-sm`}>
          <Icon className="w-5 h-5" />
        </div>
        <Sparkline color="rgba(255,255,255,0.7)" />
      </div>

      <p className="text-white/70 text-xs font-medium uppercase tracking-wider mb-1">{title}</p>
      <p className="text-2xl font-extrabold tracking-tight leading-none">{value}</p>
      {subtitle && (
        <p className="text-white/50 text-xs mt-2 font-medium">{subtitle}</p>
      )}
    </div>
  </div>
);

/* ─── Quick Action ─── */

const QuickAction = ({ icon: Icon, label, desc, color, onClick }) => (
  <button
    onClick={onClick}
    className="group flex items-center gap-4 bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 text-left w-full"
  >
    <div className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform duration-200`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-semibold text-gray-900">{label}</p>
      <p className="text-xs text-gray-400 truncate">{desc}</p>
    </div>
    <HiChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all" />
  </button>
);

/* ─── Top Leads ─── */

const TopLeads = ({ leads = [] }) => {
  const items = leads.length > 0 ? leads.slice(0, 5) : [];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
            <HiStar className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-bold text-gray-900">Top Leads</h3>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <HiUsers className="w-6 h-6 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400">No scored leads yet</p>
          <p className="text-xs text-gray-300 mt-1">Score leads via AI Insights</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((lead, i) => {
            const score = lead.score ?? 0;
            const colors =
              score >= 70
                ? 'from-green-400 to-emerald-500'
                : score >= 40
                ? 'from-amber-400 to-orange-500'
                : 'from-gray-300 to-gray-400';
            return (
              <div key={lead.id || i} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${colors} flex items-center justify-center text-white text-xs font-bold shadow-sm`}>
                  {(lead.name || '?')[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{lead.name}</p>
                  <p className="text-xs text-gray-400 truncate">{lead.company || '—'}</p>
                </div>
                <div className="text-right">
                  <span className={`text-sm font-bold ${
                    score >= 70 ? 'text-green-600' : score >= 40 ? 'text-amber-600' : 'text-gray-500'
                  }`}>
                    {score}
                  </span>
                  <p className="text-[10px] text-gray-400">score</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ─── Loading Skeleton ─── */

const DashboardSkeleton = () => (
  <div className="space-y-8 pb-8 animate-pulse">
    <div className="h-36 bg-gradient-to-r from-blue-200 to-indigo-200 rounded-2xl" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-36 bg-gray-200 rounded-2xl" />
      ))}
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-20 bg-gray-100 rounded-2xl" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 h-72 bg-gray-100 rounded-2xl" />
      <div className="h-72 bg-gray-100 rounded-2xl" />
    </div>
  </div>
);

/* ═══════════════════ MAIN ═══════════════════ */

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: stats, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: getStats,
  });

  if (isLoading) return <DashboardSkeleton />;

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center bg-white rounded-2xl shadow-sm border border-red-100 p-10 max-w-sm">
          <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <HiBolt className="w-7 h-7 text-red-400" />
          </div>
          <p className="text-red-600 font-semibold mb-1">Failed to load dashboard</p>
          <p className="text-gray-400 text-sm mb-4">Please try again</p>
          <button onClick={() => refetch()} className="btn-primary text-sm px-4 py-2">
            <HiArrowPath className="w-4 h-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  const firstName = getUserFirstName(user);
  const topLeads = stats?.top_leads || stats?.top_performing_leads || [];

  return (
    <div className="space-y-6 pb-8">
      {/* ── Welcome Banner ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 p-6 md:p-8 text-white">
        {/* Decorative */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/[0.04] rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-white/[0.03] rounded-full translate-y-1/2" />
        <div className="absolute top-8 right-20 w-16 h-16 bg-white/[0.05] rounded-full" />
        <div className="absolute bottom-4 right-1/3 w-8 h-8 bg-white/[0.06] rounded-full" />

        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-blue-200/80 text-xs font-medium tracking-wide mb-1">{dateStr()}</p>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-1">
              {greeting()}, {firstName}!
            </h1>
            <p className="text-blue-200/60 text-sm">
              You have <span className="text-white font-semibold">{stats?.active_deals || 0}</span> active deals
              worth <span className="text-white font-semibold">{formatCurrency(stats?.pipeline_value)}</span> in pipeline
            </p>
          </div>
          <div className="hidden md:block">
            <div className="w-12 h-12 bg-white/10 backdrop-blur rounded-xl flex items-center justify-center">
              <HiCalendarDays className="w-6 h-6 text-white/80" />
            </div>
          </div>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Leads"
          value={formatNumber(stats?.total_leads)}
          subtitle={`${stats?.new_leads_this_month || 0} new this month`}
          icon={HiUsers}
          gradient="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <StatCard
          title="Conversion Rate"
          value={`${(stats?.conversion_rate ?? 0).toFixed(1)}%`}
          subtitle="Lead to customer"
          icon={HiArrowTrendingUp}
          gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
        />
        <StatCard
          title="Revenue"
          value={formatCurrency(stats?.total_revenue)}
          subtitle="Closed deals"
          icon={HiCurrencyDollar}
          gradient="bg-gradient-to-br from-amber-500 to-orange-600"
        />
        <StatCard
          title="Pipeline Value"
          value={formatCurrency(stats?.pipeline_value)}
          subtitle={`${stats?.active_deals || 0} active deals`}
          icon={HiBriefcase}
          gradient="bg-gradient-to-br from-violet-500 to-purple-600"
        />
      </div>

      {/* ── Quick Actions ── */}
      <div>
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <QuickAction
            icon={HiPlus}
            label="Add Lead"
            desc="Create new lead"
            color="bg-blue-500"
            onClick={() => navigate('/leads')}
          />
          <QuickAction
            icon={HiRocketLaunch}
            label="Create Deal"
            desc="Start new opportunity"
            color="bg-emerald-500"
            onClick={() => navigate('/pipeline')}
          />
          <QuickAction
            icon={HiClipboardDocumentCheck}
            label="New Task"
            desc="Assign follow-up"
            color="bg-amber-500"
            onClick={() => navigate('/tasks')}
          />
          <QuickAction
            icon={HiSparkles}
            label="AI Insights"
            desc="View recommendations"
            color="bg-violet-500"
            onClick={() => navigate('/ai-insights')}
          />
        </div>
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <RevenueChart />
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <LeadSourceChart data={stats?.top_sources || []} />
        </div>
      </div>

      {/* ── Pipeline + Tasks ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <PipelineChart />
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <TasksDueToday />
        </div>
      </div>

      {/* ── Top Leads + Recent Activity ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <TopLeads leads={topLeads} />
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <RecentActivity />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
