import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HiSparkles,
  HiArrowPath,
  HiLightBulb,
  HiArrowTrendingUp,
  HiArrowTrendingDown,
  HiEnvelope,
  HiUserGroup,
  HiChartBar,
  HiBolt,
  HiClipboardDocument,
  HiPaperAirplane,
  HiClock,
  HiExclamationTriangle,
  HiCheckCircle,
  HiChevronRight,
  HiStar,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import {
  getInsights,
  scoreAllLeads,
  generateEmail,
  getRecommendations,
} from '../services/ai';
import { getLeads } from '../services/leads';

/* ───────────────────────── constants ───────────────────────── */

const TONE_OPTIONS = [
  { value: 'professional', label: 'Professional', icon: '🏢', desc: 'Corporate & polished' },
  { value: 'friendly', label: 'Friendly', icon: '😊', desc: 'Warm & approachable' },
  { value: 'persuasive', label: 'Persuasive', icon: '🎯', desc: 'Compelling & action-driven' },
  { value: 'formal', label: 'Formal', icon: '📜', desc: 'Traditional & respectful' },
  { value: 'casual', label: 'Casual', icon: '👋', desc: 'Relaxed & conversational' },
];

const INSIGHT_ICONS = {
  revenue: HiChartBar,
  leads: HiUserGroup,
  conversion: HiArrowTrendingUp,
  performance: HiStar,
  default: HiLightBulb,
};

const INSIGHT_COLORS = {
  revenue: { border: 'border-l-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-600', icon: 'text-emerald-500' },
  leads: { border: 'border-l-blue-500', bg: 'bg-blue-50', text: 'text-blue-600', icon: 'text-blue-500' },
  conversion: { border: 'border-l-violet-500', bg: 'bg-violet-50', text: 'text-violet-600', icon: 'text-violet-500' },
  performance: { border: 'border-l-amber-500', bg: 'bg-amber-50', text: 'text-amber-600', icon: 'text-amber-500' },
  default: { border: 'border-l-indigo-500', bg: 'bg-indigo-50', text: 'text-indigo-600', icon: 'text-indigo-500' },
};

const URGENCY_COLORS = {
  high: { bg: 'bg-red-50', border: 'border-red-200', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
  medium: { bg: 'bg-amber-50', border: 'border-amber-200', badge: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  low: { bg: 'bg-green-50', border: 'border-green-200', badge: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
};

/* ───────────────────── skeleton components ──────────────────── */

const SkeletonCard = () => (
  <div className="bg-white/60 backdrop-blur rounded-2xl border border-gray-100 p-6 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <div className="h-10 w-10 bg-gray-200 rounded-xl" />
      <div className="h-5 w-16 bg-gray-200 rounded-full" />
    </div>
    <div className="h-4 w-24 bg-gray-200 rounded mb-2" />
    <div className="h-8 w-32 bg-gray-200 rounded mb-2" />
    <div className="h-3 w-full bg-gray-100 rounded" />
  </div>
);

const SkeletonBar = () => (
  <div className="animate-pulse space-y-3">
    {[1, 2, 3].map((i) => (
      <div key={i} className="flex items-center gap-3">
        <div className="h-4 w-20 bg-gray-200 rounded" />
        <div className="flex-1 h-6 bg-gray-100 rounded-full" />
        <div className="h-4 w-10 bg-gray-200 rounded" />
      </div>
    ))}
  </div>
);

/* ─────────────────── circular gauge component ───────────────── */

const CircularGauge = ({ value, label }) => {
  const [animatedValue, setAnimatedValue] = useState(0);
  const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;
  const percentage = Math.min(numericValue > 1 ? numericValue : numericValue * 100, 100);
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (animatedValue / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedValue(percentage), 200);
    return () => clearTimeout(timer);
  }, [percentage]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#e5e7eb" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="54" fill="none"
            stroke="url(#gaugeGradient)" strokeWidth="8" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-gray-900">{animatedValue.toFixed(1)}%</span>
        </div>
      </div>
      <span className="mt-2 text-sm font-medium text-gray-500">{label}</span>
    </div>
  );
};

/* ────────────────────── sparkle animations ───────────────────── */

const SparkleField = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(18)].map((_, i) => (
      <div
        key={i}
        className="absolute rounded-full bg-white/20"
        style={{
          width: `${Math.random() * 4 + 2}px`,
          height: `${Math.random() * 4 + 2}px`,
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          animation: `sparkle ${2 + Math.random() * 3}s ease-in-out ${Math.random() * 2}s infinite`,
        }}
      />
    ))}
    <style>{`
      @keyframes sparkle {
        0%, 100% { opacity: 0; transform: scale(0) translateY(0); }
        50% { opacity: 1; transform: scale(1) translateY(-10px); }
      }
      @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes pulseGlow { 0%, 100% { box-shadow: 0 0 0 0 rgba(124, 58, 237, 0.4); } 50% { box-shadow: 0 0 20px 6px rgba(124, 58, 237, 0.15); } }
      .animate-slide-up { animation: slideUp 0.5s ease-out forwards; }
      .animate-pulse-glow { animation: pulseGlow 2s ease-in-out infinite; }
    `}</style>
  </div>
);

/* ═══════════════════════ MAIN COMPONENT ═══════════════════════ */

const AIInsightsPage = () => {
  const queryClient = useQueryClient();
  const [emailForm, setEmailForm] = useState({ lead_id: '', product: '', tone: 'professional' });
  const [generatedEmail, setGeneratedEmail] = useState(null);
  const [scoringResults, setScoringResults] = useState(null);

  /* ── queries ── */
  const { data: insights, isLoading: insightsLoading, isError: insightsError } = useQuery({
    queryKey: ['aiInsights'],
    queryFn: getInsights,
  });

  const { data: recommendations, isLoading: recsLoading } = useQuery({
    queryKey: ['aiRecommendations'],
    queryFn: getRecommendations,
  });

  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: () => getLeads(),
  });

  const leadList = Array.isArray(leads) ? leads : leads?.items || leads?.data || [];

  /* ── mutations ── */
  const scoreAllMutation = useMutation({
    mutationFn: scoreAllLeads,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['aiInsights'] });
      setScoringResults(data);
      toast.success(data?.message || 'All leads scored successfully');
    },
    onError: () => toast.error('Failed to score leads'),
  });

  const emailMutation = useMutation({
    mutationFn: generateEmail,
    onSuccess: (data) => {
      setGeneratedEmail(data);
      toast.success('Email generated successfully');
    },
    onError: () => toast.error('Failed to generate email'),
  });

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (!emailForm.lead_id) { toast.error('Please select a lead'); return; }
    emailMutation.mutate({ lead_id: parseInt(emailForm.lead_id), product: emailForm.product, tone: emailForm.tone });
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['aiInsights'] });
    queryClient.invalidateQueries({ queryKey: ['aiRecommendations'] });
    toast.success('Refreshing insights...');
  };

  /* ── derived data ── */
  const insightList = Array.isArray(insights) ? insights : insights?.insights || [];
  const conversionPredictions = insights?.conversion_predictions || null;
  const recsList = Array.isArray(recommendations) ? recommendations : recommendations?.recommendations || [];
  const selectedLead = leadList.find((l) => String(l.id) === String(emailForm.lead_id));

  /* ═════════════════════════ RENDER ═════════════════════════ */
  return (
    <div className="space-y-8 pb-12">

      {/* ──────────── HERO SECTION ──────────── */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-700 p-8 md:p-12">
        <SparkleField />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400/10 rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-xs font-medium mb-4">
              <HiSparkles className="w-3.5 h-3.5" />
              Powered by AI
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-2">
              AI-Powered Intelligence
            </h1>
            <p className="text-purple-100 text-base md:text-lg max-w-xl">
              Deep analytics, predictive scoring, and personalized recommendations — all generated by AI to accelerate your sales pipeline.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            className="self-start inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-purple-700 bg-white/90 backdrop-blur rounded-xl hover:bg-white transition-all shadow-lg shadow-purple-900/20 hover:shadow-xl hover:shadow-purple-900/30"
          >
            <HiArrowPath className="w-4 h-4" />
            Refresh All
          </button>
        </div>
      </div>

      {/* ──────────── INSIGHTS OVERVIEW ──────────── */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Insights Overview</h2>
        <p className="text-sm text-gray-500 mb-5">Key metrics and trends detected by AI</p>

        {insightsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : insightsError ? (
          <div className="text-center py-12 bg-white/60 backdrop-blur rounded-2xl border border-gray-100">
            <HiExclamationTriangle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Unable to load insights. Try refreshing.</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {insightList.map((insight, index) => {
              const IconComponent = INSIGHT_ICONS[insight.type] || INSIGHT_ICONS.default;
              const colors = INSIGHT_COLORS[insight.type] || INSIGHT_COLORS.default;
              const isPositiveTrend = insight.trend === 'up' || insight.trend === 'positive';
              const isNegativeTrend = insight.trend === 'down' || insight.trend === 'negative';

              return (
                <div
                  key={index}
                  className={`break-inside-avoid bg-white/70 backdrop-blur-sm rounded-2xl border border-gray-100 border-l-4 ${colors.border} p-5 hover:shadow-lg hover:shadow-gray-200/50 transition-all duration-300 group animate-slide-up`}
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`p-2.5 ${colors.bg} rounded-xl group-hover:scale-110 transition-transform`}>
                      <IconComponent className={`w-5 h-5 ${colors.icon}`} />
                    </div>
                    {insight.trend && (
                      <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                        isPositiveTrend ? 'bg-emerald-50 text-emerald-600' : isNegativeTrend ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-500'
                      }`}>
                        {isPositiveTrend ? (
                          <HiArrowTrendingUp className="w-3.5 h-3.5 animate-bounce" />
                        ) : isNegativeTrend ? (
                          <HiArrowTrendingDown className="w-3.5 h-3.5" />
                        ) : null}
                        {insight.trend_value || insight.trend}
                      </div>
                    )}
                  </div>

                  <h3 className="text-sm font-medium text-gray-500 mb-1.5">{insight.title || insight.name}</h3>

                  {/* Smart value display */}
                  {insight.value === null || insight.value === undefined ? (
                    <p className="text-2xl font-bold text-gray-300 mb-1">N/A</p>
                  ) : typeof insight.value === 'object' ? (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {Object.entries(insight.value).map(([k, v]) => (
                        <span key={k} className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg ${colors.bg} ${colors.text}`}>
                          <span className="text-gray-500">{k}:</span> {v}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-3xl font-extrabold text-gray-900 mb-1">{insight.value}</p>
                  )}

                  {insight.description && (
                    <p className="text-xs text-gray-400 leading-relaxed">{insight.description}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ──────────── CONVERSION PREDICTIONS ──────────── */}
      {conversionPredictions && (
        <section className="bg-white/70 backdrop-blur-sm rounded-2xl border border-gray-100 p-6 md:p-8">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-violet-100 rounded-xl">
              <HiChartBar className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Conversion Predictions</h2>
              <p className="text-xs text-gray-500">AI-predicted conversion rates across dimensions</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Overall rate gauge */}
            {conversionPredictions.overall_rate != null && (
              <div className="flex items-center justify-center">
                <CircularGauge
                  value={conversionPredictions.overall_rate}
                  label="Overall Conversion Rate"
                />
              </div>
            )}

            {/* By source - progress bars */}
            {conversionPredictions.by_source && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-4">By Source</h3>
                <div className="space-y-3">
                  {Object.entries(conversionPredictions.by_source).map(([source, rate]) => {
                    const pct = typeof rate === 'number' ? (rate > 1 ? rate : rate * 100) : 0;
                    return (
                      <div key={source}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium text-gray-600 capitalize">{source}</span>
                          <span className="font-semibold text-gray-900">{pct.toFixed(1)}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-1000 ease-out"
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* By stage - funnel */}
            {conversionPredictions.by_stage && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-4">By Stage</h3>
                <div className="space-y-2">
                  {Object.entries(conversionPredictions.by_stage).map(([stage, rate], i, arr) => {
                    const pct = typeof rate === 'number' ? (rate > 1 ? rate : rate * 100) : 0;
                    const widthPct = 100 - (i / arr.length) * 40;
                    return (
                      <div key={stage} className="flex flex-col items-center">
                        <div
                          className="relative flex items-center justify-between px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 transition-all hover:shadow-md"
                          style={{ width: `${widthPct}%` }}
                        >
                          <span className="text-xs font-medium text-gray-700 capitalize">{stage}</span>
                          <span className="text-xs font-bold text-indigo-600">{pct.toFixed(1)}%</span>
                        </div>
                        {i < arr.length - 1 && (
                          <HiChevronRight className="w-4 h-4 text-indigo-300 rotate-90 my-0.5" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ──────────── LEAD SCORING ──────────── */}
      <section className="bg-white/70 backdrop-blur-sm rounded-2xl border border-gray-100 p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-100 to-yellow-100 rounded-xl">
              <HiBolt className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Lead Scoring</h2>
              <p className="text-xs text-gray-500">Score all leads using AI-powered analysis</p>
            </div>
          </div>

          <button
            onClick={() => scoreAllMutation.mutate()}
            disabled={scoreAllMutation.isPending}
            className="relative inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-yellow-500 rounded-xl hover:from-amber-600 hover:to-yellow-600 disabled:opacity-50 transition-all shadow-lg shadow-amber-200 hover:shadow-xl hover:shadow-amber-300 animate-pulse-glow"
          >
            {scoreAllMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                Scoring Leads...
              </>
            ) : (
              <>
                <HiBolt className="w-5 h-5" />
                Score All Leads
              </>
            )}
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          Use AI to evaluate all leads based on engagement, demographics, and behavior patterns. Higher scores indicate higher likelihood of conversion.
        </p>

        {/* Scoring results table */}
        {scoringResults?.results && scoringResults.results.length > 0 && (
          <div className="mt-6 overflow-hidden rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Lead Name</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Old Score</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">New Score</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Recommendation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {scoringResults.results.map((result, i) => (
                  <tr key={i} className="hover:bg-gray-50/50 transition-colors animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                    <td className="px-4 py-3 font-medium text-gray-900">{result.lead_name || result.name || 'Unknown'}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 text-gray-500 font-semibold text-sm">
                        {result.old_score ?? '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm ${
                        (result.new_score || 0) >= 70 ? 'bg-emerald-100 text-emerald-700' :
                        (result.new_score || 0) >= 40 ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {result.new_score ?? '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {result.recommendation ? (
                        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${
                          result.recommendation.toLowerCase().includes('high') || result.recommendation.toLowerCase().includes('hot')
                            ? 'bg-emerald-100 text-emerald-700'
                            : result.recommendation.toLowerCase().includes('low') || result.recommendation.toLowerCase().includes('cold')
                            ? 'bg-red-100 text-red-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          <HiCheckCircle className="w-3.5 h-3.5" />
                          {result.recommendation}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ──────────── EMAIL GENERATOR ──────────── */}
      <section className="bg-white/70 backdrop-blur-sm rounded-2xl border border-gray-100 p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl">
            <HiEnvelope className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">AI Email Generator</h2>
            <p className="text-xs text-gray-500">Craft personalized emails with AI assistance</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-5">
            {/* Lead selector */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Select Lead *</label>
              <select
                value={emailForm.lead_id}
                onChange={(e) => setEmailForm((prev) => ({ ...prev, lead_id: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white/80 backdrop-blur"
              >
                <option value="">Choose a lead...</option>
                {leadList.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.name} {lead.email ? `- ${lead.email}` : lead.company ? `- ${lead.company}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Product input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Product / Service</label>
              <input
                type="text"
                value={emailForm.product}
                onChange={(e) => setEmailForm((prev) => ({ ...prev, product: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white/80 backdrop-blur"
                placeholder="e.g. CRM Software, Marketing Suite..."
              />
            </div>

            {/* Tone selector - visual radio cards */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Tone</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TONE_OPTIONS.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setEmailForm((prev) => ({ ...prev, tone: t.value }))}
                    className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 text-center transition-all ${
                      emailForm.tone === t.value
                        ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                        : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-lg">{t.icon}</span>
                    <span className={`text-xs font-semibold ${emailForm.tone === t.value ? 'text-indigo-700' : 'text-gray-700'}`}>{t.label}</span>
                    <span className="text-[10px] text-gray-400 leading-tight">{t.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={emailMutation.isPending}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-200"
            >
              {emailMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Generating...
                </>
              ) : (
                <>
                  <HiSparkles className="w-4 h-4" />
                  Generate Email
                </>
              )}
            </button>
          </form>

          {/* Right: Email preview */}
          <div className="flex flex-col">
            {generatedEmail ? (
              <div className="flex-1 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-slide-up">
                {/* Email header bar */}
                <div className="bg-gray-50 border-b border-gray-200 px-5 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <span className="text-xs font-medium text-gray-400">New Message</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const text = generatedEmail.subject
                          ? `Subject: ${generatedEmail.subject}\n\n${generatedEmail.body || generatedEmail.content || generatedEmail.email}`
                          : generatedEmail.body || generatedEmail.content || generatedEmail.email || '';
                        navigator.clipboard.writeText(text);
                        toast.success('Copied to clipboard');
                      }}
                      className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Copy"
                    >
                      <HiClipboardDocument className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => toast.success('Email sending is a placeholder for now')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <HiPaperAirplane className="w-3 h-3" />
                      Send
                    </button>
                  </div>
                </div>

                {/* Email fields */}
                <div className="px-5 py-3 border-b border-gray-100 space-y-1.5">
                  {selectedLead && (
                    <div className="flex items-center text-xs">
                      <span className="text-gray-400 w-16 font-medium">To:</span>
                      <span className="text-gray-700">{selectedLead.name} {selectedLead.email ? `<${selectedLead.email}>` : ''}</span>
                    </div>
                  )}
                  {generatedEmail.subject && (
                    <div className="flex items-center text-xs">
                      <span className="text-gray-400 w-16 font-medium">Subject:</span>
                      <span className="text-gray-900 font-semibold">{generatedEmail.subject}</span>
                    </div>
                  )}
                </div>

                {/* Email body */}
                <div className="px-5 py-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                  {generatedEmail.body || generatedEmail.content || generatedEmail.email || JSON.stringify(generatedEmail, null, 2)}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-200 min-h-[300px]">
                <div className="text-center">
                  <HiEnvelope className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                  <p className="text-sm text-gray-400 font-medium">Email preview will appear here</p>
                  <p className="text-xs text-gray-300 mt-1">Fill the form and click Generate</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ──────────── RECOMMENDATIONS ──────────── */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-gradient-to-br from-amber-100 to-orange-100 rounded-xl">
            <HiLightBulb className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Recommendations</h2>
            <p className="text-xs text-gray-500">AI-generated action items for your pipeline</p>
          </div>
        </div>

        {recsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : recsList.length === 0 ? (
          <div className="text-center py-12 bg-white/60 backdrop-blur rounded-2xl border border-gray-100">
            <HiLightBulb className="w-8 h-8 text-gray-200 mx-auto mb-2" />
            <p className="text-sm text-gray-400">No recommendations available at this time.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recsList.map((rec, index) => {
              const urgency = (rec.urgency || rec.priority || 'medium').toLowerCase();
              const colors = URGENCY_COLORS[urgency] || URGENCY_COLORS.medium;

              return (
                <div
                  key={index}
                  className={`${colors.bg} border ${colors.border} rounded-2xl p-5 transition-all hover:shadow-lg hover:shadow-gray-200/50 animate-slide-up group`}
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${colors.dot}`} />
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${colors.badge} px-2 py-0.5 rounded-full`}>
                        {urgency}
                      </span>
                    </div>
                    {rec.days_since_contact != null && (
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <HiClock className="w-3 h-3" />
                        {rec.days_since_contact}d ago
                      </div>
                    )}
                  </div>

                  {rec.lead_name && (
                    <p className="text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                      <HiUserGroup className="w-3 h-3" />
                      {rec.lead_name}
                    </p>
                  )}

                  <p className="text-sm font-semibold text-gray-900 mb-1">
                    {rec.title || rec.action || rec.recommendation}
                  </p>

                  {(rec.description || rec.reason) && (
                    <p className="text-xs text-gray-500 leading-relaxed mb-4">
                      {rec.description || rec.reason}
                    </p>
                  )}

                  <button
                    onClick={() => toast.success(`Action taken for: ${rec.lead_name || rec.title || 'recommendation'}`)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 group-hover:translate-x-0.5 transition-all"
                  >
                    Take Action
                    <HiChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default AIInsightsPage;
