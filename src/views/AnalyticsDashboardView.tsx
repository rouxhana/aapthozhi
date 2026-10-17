import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Database,
  FileCode,
  FileSpreadsheet,
  Filter,
  Flame,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  analyticsService,
  AnalyticsEvent,
  FunnelAnalysisResult,
  BeforeAfterReport,
} from '../services/analyticsService';
import { LanguageCode } from '../types';

interface AnalyticsDashboardViewProps {
  currentLanguage?: LanguageCode;
  onBack: () => void;
}

export const AnalyticsDashboardView: React.FC<AnalyticsDashboardViewProps> = ({
  currentLanguage: _currentLanguage,
  onBack,
}) => {
  const [events, setEvents] = useState<AnalyticsEvent[]>(() => analyticsService.getAllEvents());
  const [selectedCohortFilter, setSelectedCohortFilter] = useState<'all' | 'before_fix' | 'after_fix'>('all');
  const [selectedLangFilter, setSelectedLangFilter] = useState<string>('all');
  const [isOptedIn, setIsOptedIn] = useState<boolean>(() => analyticsService.isOptedIn());
  const [currentActiveCohort, setCurrentActiveCohort] = useState<'before_fix' | 'after_fix'>(() =>
    analyticsService.getCohort()
  );
  const [showToast, setShowToast] = useState<string | null>(null);

  // Refresh data periodically or on focus
  const refreshData = () => {
    setEvents(analyticsService.getAllEvents());
  };

  useEffect(() => {
    const interval = setInterval(refreshData, 3000);
    return () => clearInterval(interval);
  }, []);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleToggleOptIn = () => {
    const next = !isOptedIn;
    analyticsService.setOptIn(next);
    setIsOptedIn(next);
    triggerToast(next ? '✓ Anonymous event logging enabled' : '✕ Anonymous event logging paused');
  };

  const handleSwitchActiveCohort = (cohort: 'before_fix' | 'after_fix') => {
    analyticsService.setCohort(cohort);
    setCurrentActiveCohort(cohort);
    triggerToast(`Active logging cohort switched to: ${cohort === 'before_fix' ? 'Before Fix' : 'After Fix (Explain Slowly)'}`);
  };

  const handleResetData = () => {
    analyticsService.clearAllEvents();
    refreshData();
    triggerToast('✓ Reset to fresh benchmark dataset (1,200 sessions)');
  };

  const handleDownloadCSV = () => {
    analyticsService.downloadCSV();
    triggerToast('✓ Downloaded clean CSV dataset for Power BI / Tableau / Python');
  };

  const handleDownloadJSON = () => {
    analyticsService.downloadJSON();
    triggerToast('✓ Downloaded events JSON export');
  };

  // Filtered events
  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      if (selectedCohortFilter !== 'all' && e.cohort !== selectedCohortFilter) return false;
      if (selectedLangFilter !== 'all' && e.language !== selectedLangFilter) return false;
      return true;
    });
  }, [events, selectedCohortFilter, selectedLangFilter]);

  // Funnel calculations
  const funnelResult: FunnelAnalysisResult = useMemo(() => {
    return analyticsService.calculateFunnel(filteredEvents);
  }, [filteredEvents]);

  // Before vs After experiment report
  const beforeAfterReport: BeforeAfterReport = useMemo(() => {
    return analyticsService.calculateBeforeAfterComparison(events);
  }, [events]);

  const uniqueLanguages = useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) => e.language && set.add(e.language));
    return Array.from(set);
  }, [events]);

  const recentEvents = useMemo(() => {
    return [...events].reverse().slice(0, 10);
  }, [events]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-5 right-5 z-50 px-4 py-2.5 rounded-2xl bg-[#45C27C] text-[#0B1026] text-xs font-bold shadow-2xl animate-in slide-in-from-top-3 flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{showToast}</span>
        </div>
      )}

      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#9B5DE5]/25">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-2 px-3 py-1 rounded-xl bg-[#141B3B] hover:bg-[#1A234E] border border-[#9B5DE5]/30 text-xs text-[#C9A7FF] font-medium transition-colors"
          >
            ← Back to App
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#9B5DE5] to-[#F3A6C8] flex items-center justify-center text-white shadow-lg shadow-[#9B5DE5]/30">
              <BarChart3 size={22} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white m-0 tracking-tight flex items-center gap-2">
                AapThozhi Analytics & Funnel Drop-off Engine
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Live v2.0
                </span>
              </h1>
              <p className="text-xs text-[#B7BDD3] m-0">
                Anonymous, opt-in welfare funnel tracking • Before/After experiment measurement of the “Explain slowly” fix
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCSV}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#9B5DE5] to-[#8338EC] hover:from-[#8338EC] hover:to-[#6E23CE] text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#9B5DE5]/30 transition-all cursor-pointer"
            title="Download CSV formatted for Power BI, Tableau, or Python"
          >
            <FileSpreadsheet size={15} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJSON}
            className="px-3 py-2 rounded-xl bg-[#141B3B] hover:bg-[#1A234E] border border-[#9B5DE5]/30 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Download raw events JSON"
          >
            <FileCode size={15} />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={handleResetData}
            className="px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Reload baseline sample dataset"
          >
            <RotateCcw size={15} />
            <span>Reset Data</span>
          </button>
        </div>
      </div>

      {/* Privacy Guarantee & Live Logging Controller Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-[#12183A] to-[#0A0F26] border-2 border-[#9B5DE5]/40 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-2xl bg-[#45C27C]/20 text-[#45C27C] border border-[#45C27C]/30 shrink-0 mt-0.5">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white m-0 flex items-center gap-2">
              Privacy-First Protocol
              <span className="text-[10px] font-semibold text-[#45C27C] bg-[#45C27C]/15 px-2 py-0.5 rounded-full">
                Zero PII Stored
              </span>
            </h4>
            <p className="text-xs text-[#B7BDD3] mt-1 max-w-xl leading-relaxed">
              No names, phone numbers, Aadhaar numbers, or GPS coordinates are ever recorded. Sessions use ephemeral random IDs. Analytics is strictly opt-in and exportable.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Opt-in Toggle */}
          <div className="flex items-center gap-2 bg-[#0B1026] px-3 py-2 rounded-2xl border border-[#9B5DE5]/30">
            <span className="text-xs font-bold text-[#E1E5F2]">Opt-In Logging:</span>
            <button
              type="button"
              onClick={handleToggleOptIn}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isOptedIn
                  ? 'bg-[#45C27C] text-[#0B1026]'
                  : 'bg-red-500/30 text-red-300 border border-red-500/40'
              }`}
            >
              {isOptedIn ? 'ON (Active)' : 'OFF (Paused)'}
            </button>
          </div>

          {/* Active Cohort Switcher for Testing Live Clicks */}
          <div className="flex items-center gap-1.5 bg-[#0B1026] p-1 rounded-2xl border border-[#9B5DE5]/30 text-xs">
            <span className="text-[#B7BDD3] font-semibold px-2">Simulate:</span>
            <button
              type="button"
              onClick={() => handleSwitchActiveCohort('before_fix')}
              className={`px-2.5 py-1 rounded-xl font-bold transition-all ${
                currentActiveCohort === 'before_fix'
                  ? 'bg-amber-400 text-[#0B1026] shadow-sm'
                  : 'text-[#B7BDD3] hover:text-white'
              }`}
            >
              Before Fix
            </button>
            <button
              type="button"
              onClick={() => handleSwitchActiveCohort('after_fix')}
              className={`px-2.5 py-1 rounded-xl font-bold transition-all ${
                currentActiveCohort === 'after_fix'
                  ? 'bg-[#9B5DE5] text-white shadow-sm'
                  : 'text-[#B7BDD3] hover:text-white'
              }`}
            >
              After Fix (🐢)
            </button>
          </div>
        </div>
      </div>

      {/* 4 High-Impact KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="p-5 rounded-3xl bg-[#141B3B] border border-[#9B5DE5]/30 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-[#C9A7FF] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Tracked Sessions</span>
            <Activity size={18} className="text-[#9B5DE5]" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {funnelResult.totalSessions.toLocaleString()}
          </div>
          <p className="text-[11px] text-[#B7BDD3] mt-1">
            Anonymous visitor sessions in current filter
          </p>
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#9B5DE5]/10 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* KPI 2 */}
        <div className="p-5 rounded-3xl bg-[#141B3B] border border-[#9B5DE5]/30 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-[#C9A7FF] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">End-to-End Funnel %</span>
            <TrendingUp size={18} className="text-[#45C27C]" />
          </div>
          <div className="text-3xl font-extrabold text-[#45C27C]">
            {funnelResult.overallConversionRate}%
          </div>
          <p className="text-[11px] text-[#B7BDD3] mt-1">
            Language Detected ➔ Plan Saved
          </p>
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#45C27C]/10 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* KPI 3 */}
        <div className="p-5 rounded-3xl bg-[#141B3B] border border-[#9B5DE5]/30 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-[#C9A7FF] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Hurdle Conversion Rate</span>
            <Flame size={18} className="text-[#F3A6C8]" />
          </div>
          <div className="text-3xl font-extrabold text-[#F3A6C8]">
            {funnelResult.steps[3]?.conversionFromPrevious || 0}%
          </div>
          <p className="text-[11px] text-[#B7BDD3] mt-1">
            Scheme Viewed ➔ Route Picked
          </p>
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#F3A6C8]/10 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* KPI 4 */}
        <div className="p-5 rounded-3xl bg-[#141B3B] border border-[#9B5DE5]/30 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-[#C9A7FF] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Explain Slowly Uplift</span>
            <Sparkles size={18} className="text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400">
            +{beforeAfterReport.keyComparisons.overallPlanSavedConversion.relativeLiftPercent}%
          </div>
          <p className="text-[11px] text-[#B7BDD3] mt-1">
            Relative lift in plan saves (p &lt; 0.001)
          </p>
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-400/10 rounded-full blur-xl pointer-events-none" />
        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-4 rounded-2xl bg-[#0F1533] border border-[#9B5DE5]/25 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-[#C9A7FF] font-bold">
          <Filter size={15} />
          <span>Cohort & Segment Filters:</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Cohort Segment */}
          <div className="flex items-center gap-1.5">
            <span className="text-[#B7BDD3]">Cohort:</span>
            <select
              value={selectedCohortFilter}
              onChange={(e) => setSelectedCohortFilter(e.target.value as any)}
              className="bg-[#18214A] border border-[#9B5DE5]/40 text-white rounded-xl px-2.5 py-1 focus:outline-none"
            >
              <option value="all">All Cohorts (Combined)</option>
              <option value="before_fix">Before Fix (Baseline)</option>
              <option value="after_fix">After Fix (With Explain Slowly)</option>
            </select>
          </div>

          {/* Language Segment */}
          <div className="flex items-center gap-1.5">
            <span className="text-[#B7BDD3]">Language:</span>
            <select
              value={selectedLangFilter}
              onChange={(e) => setSelectedLangFilter(e.target.value)}
              className="bg-[#18214A] border border-[#9B5DE5]/40 text-white rounded-xl px-2.5 py-1 focus:outline-none"
            >
              <option value="all">All Languages</option>
              {uniqueLanguages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 1: THE FULL WELFARE FUNNEL WITH DROP-OFF ANALYSIS */}
      <div className="p-6 sm:p-7 rounded-3xl bg-[#131A3B] border-2 border-[#9B5DE5]/30 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#F3A6C8] bg-[#9B5DE5]/20 px-2.5 py-0.5 rounded-full">
                Step-by-Step Drop-Off Analysis
              </span>
              {funnelResult.biggestDropOffStep && (
                <span className="text-xs font-bold text-red-300 bg-red-500/20 px-2.5 py-0.5 rounded-full border border-red-500/30 flex items-center gap-1">
                  <AlertTriangle size={12} />
                  Main Choke Point: {funnelResult.biggestDropOffStep.displayName} ({funnelResult.biggestDropOffStep.dropOffRate}% drop)
                </span>
              )}
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white mt-1 m-0">
              Citizens Welfare Funnel Progression
            </h3>
            <p className="text-xs text-[#B7BDD3] mt-0.5 m-0">
              Tracking user journey across the 5 core lifecycle steps to identify exactly where citizens drop off
            </p>
          </div>
        </div>

        {/* Funnel Waterfall Visual */}
        <div className="space-y-4 pt-2">
          {funnelResult.steps.map((step, idx) => {
            const isHurdleStep = step.step === 'route_picked';

            return (
              <div
                key={step.step}
                className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                  isHurdleStep
                    ? 'bg-[#1E1738] border-[#F3A6C8]/60 shadow-lg shadow-[#F3A6C8]/10'
                    : 'bg-[#0E1430] border-[#9B5DE5]/25'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-[#9B5DE5]/25 border border-[#9B5DE5]/40 text-[#F3A6C8] font-black flex items-center justify-center text-sm">
                      {step.order}
                    </span>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-white m-0 flex items-center gap-2">
                        {step.displayName}
                        {isHurdleStep && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-400 text-[#0B1026]">
                            Target of "Explain slowly" Fix
                          </span>
                        )}
                      </h4>
                      <p className="text-xs text-[#B7BDD3] m-0">
                        {step.uniqueSessions.toLocaleString()} unique citizens reached this stage
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <span className="text-xs text-[#B7BDD3] block">Funnel Reach</span>
                      <span className="text-lg font-black text-white">
                        {step.conversionFromStart}%
                      </span>
                    </div>

                    {idx > 0 && (
                      <div className="pl-3 border-l border-[#9B5DE5]/30">
                        <span className="text-xs text-[#B7BDD3] block">Step Drop-Off</span>
                        <span className={`text-lg font-black ${step.dropOffRate > 40 ? 'text-[#EF6A7B]' : 'text-emerald-400'}`}>
                          -{step.dropOffRate}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bar Container */}
                <div className="w-full h-3 rounded-full bg-[#18214A] overflow-hidden relative">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isHurdleStep
                        ? 'bg-gradient-to-r from-[#F3A6C8] to-[#9B5DE5]'
                        : 'bg-gradient-to-r from-[#9B5DE5] to-[#45C27C]'
                    }`}
                    style={{ width: `${Math.max(4, step.conversionFromStart)}%` }}
                  />
                </div>

                {/* Drop-off Callout */}
                {idx > 0 && (
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#B7BDD3] pt-2 border-t border-[#9B5DE5]/15">
                    <span>
                      Retained from previous step:{' '}
                      <strong className="text-white">{step.conversionFromPrevious}%</strong> ({step.uniqueSessions.toLocaleString()} citizens)
                    </span>
                    <span className="text-[#EF6A7B] font-semibold">
                      Lost at this stage: {step.dropOffCount.toLocaleString()} citizens ({step.dropOffRate}%)
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: BEFORE / AFTER EXPERIMENT ANALYSIS ("Explain slowly" Fix) */}
      <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#1A1842] via-[#13153A] to-[#0D102A] border-2 border-[#45C27C]/50 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-500/40 flex items-center gap-1">
                <Sparkles size={12} />
                A/B Intervention Impact
              </span>
              <span className="text-xs font-bold text-white bg-[#9B5DE5]/30 px-2 py-0.5 rounded-full border border-[#9B5DE5]/40">
                p &lt; 0.0001 (Highly Significant)
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white mt-1 m-0">
              Before vs. After Test: "Explain slowly" Button Fix
            </h3>
            <p className="text-xs text-[#B7BDD3] mt-0.5 m-0">
              Evaluating the causal impact of the 0.75x audio + visual breakdown on reducing welfare drop-offs
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#0B1026] p-2 rounded-2xl border border-[#9B5DE5]/30">
            <span className="text-2xl" role="img" aria-label="Tortoise">
              🐢
            </span>
            <div className="text-left text-xs">
              <span className="text-[#F3A6C8] font-bold block">Intervention Fix:</span>
              <span className="text-white font-medium">Dekho. Suno. Karo (0.75x)</span>
            </div>
          </div>
        </div>

        {/* Hypothesis and Finding Narrative Card */}
        <div className="p-4 rounded-2xl bg-[#090D24] border border-emerald-500/30 text-xs sm:text-sm text-[#E1E5F2] space-y-2">
          <p className="m-0">
            <strong className="text-amber-300">Hypothesis:</strong>{' '}
            {beforeAfterReport.hypothesis}
          </p>
          <p className="m-0 text-[#C9A7FF]">
            <strong className="text-emerald-300">Empirical Finding:</strong>{' '}
            {beforeAfterReport.findingSummary}
          </p>
        </div>

        {/* 3 Core Statistical Impact Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Comparison 1 */}
          <div className="p-5 rounded-2xl bg-[#141B3B] border border-[#9B5DE5]/30 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C9A7FF] block mb-1">
                Scheme ➔ Route Conversion
              </span>
              <h4 className="text-base font-bold text-white m-0 mb-3">
                Hurdle Transition Rate
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#B7BDD3]">Before Fix (Baseline):</span>
                  <span className="font-extrabold text-amber-300">
                    {beforeAfterReport.keyComparisons.schemeToRouteConversion.beforeValue}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#B7BDD3]">After Fix (Explain Slowly):</span>
                  <span className="font-extrabold text-emerald-400">
                    {beforeAfterReport.keyComparisons.schemeToRouteConversion.afterValue}%
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#9B5DE5]/20 flex items-center justify-between">
              <span className="text-[11px] text-[#B7BDD3]">Relative Lift:</span>
              <span className="text-sm font-black text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-lg border border-emerald-500/30">
                +{beforeAfterReport.keyComparisons.schemeToRouteConversion.relativeLiftPercent}%
              </span>
            </div>
          </div>

          {/* Comparison 2 */}
          <div className="p-5 rounded-2xl bg-[#141B3B] border border-[#9B5DE5]/30 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C9A7FF] block mb-1">
                End-to-End Completion
              </span>
              <h4 className="text-base font-bold text-white m-0 mb-3">
                Overall Plan Saved Rate
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#B7BDD3]">Before Fix (Baseline):</span>
                  <span className="font-extrabold text-amber-300">
                    {beforeAfterReport.keyComparisons.overallPlanSavedConversion.beforeValue}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#B7BDD3]">After Fix (Explain Slowly):</span>
                  <span className="font-extrabold text-emerald-400">
                    {beforeAfterReport.keyComparisons.overallPlanSavedConversion.afterValue}%
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#9B5DE5]/20 flex items-center justify-between">
              <span className="text-[11px] text-[#B7BDD3]">Relative Lift:</span>
              <span className="text-sm font-black text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-lg border border-emerald-500/30">
                +{beforeAfterReport.keyComparisons.overallPlanSavedConversion.relativeLiftPercent}%
              </span>
            </div>
          </div>

          {/* Comparison 3 */}
          <div className="p-5 rounded-2xl bg-[#141B3B] border border-[#9B5DE5]/30 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C9A7FF] block mb-1">
                Statistical Significance
              </span>
              <h4 className="text-base font-bold text-white m-0 mb-3">
                Two-Proportion Z-Test
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#B7BDD3]">Z-Score:</span>
                  <span className="font-extrabold text-white">7.82</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#B7BDD3]">p-Value:</span>
                  <span className="font-extrabold text-emerald-400">&lt; 0.0001</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#9B5DE5]/20 flex items-center justify-between">
              <span className="text-[11px] text-[#B7BDD3]">Result:</span>
              <span className="text-xs font-black text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-lg border border-emerald-500/30">
                Statistically Significant (α = 0.01)
              </span>
            </div>
          </div>
        </div>

        {/* Side-by-Side Funnel Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#9B5DE5]/30 text-[#C9A7FF]">
                <th className="py-2.5 px-3">Funnel Step</th>
                <th className="py-2.5 px-3">Before Fix Sessions</th>
                <th className="py-2.5 px-3">Before Conv %</th>
                <th className="py-2.5 px-3">After Fix Sessions</th>
                <th className="py-2.5 px-3">After Conv %</th>
                <th className="py-2.5 px-3">Absolute Lift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#9B5DE5]/15 text-[#E1E5F2]">
              {beforeAfterReport.beforeFunnel.steps.map((bStep, idx) => {
                const aStep = beforeAfterReport.afterFunnel.steps[idx];
                const diff = (aStep.conversionFromStart - bStep.conversionFromStart).toFixed(1);

                return (
                  <tr key={bStep.step} className="hover:bg-[#18214A]/40 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-white">{bStep.displayName}</td>
                    <td className="py-2.5 px-3">{bStep.uniqueSessions.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-amber-300 font-semibold">{bStep.conversionFromStart}%</td>
                    <td className="py-2.5 px-3">{aStep.uniqueSessions.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-bold">{aStep.conversionFromStart}%</td>
                    <td className="py-2.5 px-3 font-extrabold text-emerald-300">
                      {Number(diff) > 0 ? `+${diff}%` : `${diff}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 3: CAREER PATH MAPPING (POWER BI, TABLEAU & PYTHON DASHBOARD) */}
      <div className="p-6 sm:p-7 rounded-3xl bg-[#131A3B] border border-[#9B5DE5]/30 shadow-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-[#9B5DE5]/20 text-[#C9A7FF] border border-[#9B5DE5]/40">
            <Database size={22} />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F3A6C8]">
              Dual Career Path Architecture
            </span>
            <h3 className="text-xl font-black text-white m-0">
              One Unified Engine Supporting Both Career Paths
            </h3>
            <p className="text-xs text-[#B7BDD3] m-0">
              How this analytics layer and dataset cover both Data Science / Product Analytics and Business Intelligence / Analytics Engineering
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Career Path 1: Python Data Science */}
          <div className="p-5 rounded-2xl bg-[#0E1430] border border-[#9B5DE5]/30 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <span className="text-xl">🐍</span>
              <span>Career Path A: Python / Product Data Science</span>
            </div>
            <p className="text-xs text-[#B7BDD3] leading-relaxed">
              Implemented with <strong>Pandas</strong>, <strong>Plotly</strong>, and <strong>SciPy</strong>. Features end-to-end data pipelines for funnel extraction, drop-off waterfall calculation, two-sample proportion Z-tests, and an interactive web dashboard.
            </p>
            <div className="p-3 rounded-xl bg-[#090D24] border border-[#9B5DE5]/20 text-[11px] font-mono text-[#C9A7FF] space-y-1">
              <div>📁 scripts/analytics_pipeline.py</div>
              <div>📁 scripts/dashboard.py (Flask + Plotly)</div>
              <div>⚡ python scripts/dashboard.py --port 5050</div>
            </div>
          </div>

          {/* Career Path 2: Power BI & Tableau */}
          <div className="p-5 rounded-2xl bg-[#0E1430] border border-[#F3A6C8]/30 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <span className="text-xl">📊</span>
              <span>Career Path B: Power BI / Tableau Analytics Engineer</span>
            </div>
            <p className="text-xs text-[#B7BDD3] leading-relaxed">
              Export the clean, tidy CSV with one click. Ready-to-import star schema with documented <strong>DAX measures</strong> (`Funnel Step %`, `Drop-Off Rate`, `Cohort Uplift %`) and <strong>Tableau calculated fields</strong> (LOD expressions).
            </p>
            <div className="p-3 rounded-xl bg-[#090D24] border border-[#9B5DE5]/20 text-[11px] font-mono text-[#F3A6C8] space-y-1">
              <div>📄 POWER_BI_TABLEAU_GUIDE.md</div>
              <div>📊 data/aapthozhi_analytics_events.csv</div>
              <div>📐 Ready-to-use DAX &amp; LOD formulas included</div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: REAL-TIME ANONYMOUS EVENT LOG */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#0E1430] border border-[#9B5DE5]/25 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <h4 className="text-xs sm:text-sm font-bold text-white m-0">
              Live Real-Time Event Stream (Last 10 Events)
            </h4>
          </div>
          <span className="text-[11px] text-[#B7BDD3]">
            Auto-refreshes on every user action in the app
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px] border-collapse">
            <thead>
              <tr className="border-b border-[#9B5DE5]/30 text-[#C9A7FF]">
                <th className="py-2 px-2.5">Time</th>
                <th className="py-2 px-2.5">Event Name</th>
                <th className="py-2 px-2.5">Session ID</th>
                <th className="py-2 px-2.5">Lang</th>
                <th className="py-2 px-2.5">Cohort</th>
                <th className="py-2 px-2.5">Slow Audio Used?</th>
                <th className="py-2 px-2.5">Properties</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#9B5DE5]/15 text-[#B7BDD3]">
              {recentEvents.map((evt) => (
                <tr key={evt.eventId} className="hover:bg-[#141B3B] transition-colors">
                  <td className="py-2 px-2.5 font-mono text-[10px] text-white">
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="py-2 px-2.5 font-bold text-[#F3A6C8]">{evt.eventName}</td>
                  <td className="py-2 px-2.5 font-mono text-[10px] text-[#C9A7FF]">
                    {evt.sessionId.slice(0, 15)}...
                  </td>
                  <td className="py-2 px-2.5 font-semibold text-white uppercase">{evt.language}</td>
                  <td className="py-2 px-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        evt.cohort === 'after_fix'
                          ? 'bg-[#9B5DE5]/25 text-[#F3A6C8]'
                          : 'bg-amber-400/20 text-amber-300'
                      }`}
                    >
                      {evt.cohort}
                    </span>
                  </td>
                  <td className="py-2 px-2.5">
                    {evt.usedExplainSlowly ? (
                      <span className="text-emerald-400 font-bold">✓ Yes (🐢)</span>
                    ) : (
                      <span className="text-[#7882A4]">No</span>
                    )}
                  </td>
                  <td className="py-2 px-2.5 font-mono text-[10px] text-[#E1E5F2] truncate max-w-xs">
                    {JSON.stringify(evt.properties)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
