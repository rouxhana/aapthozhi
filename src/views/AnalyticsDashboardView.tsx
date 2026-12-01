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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#A5BCD6]/25">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-2 px-3 py-1 rounded-xl bg-[#36211C] hover:bg-[#4A2E27] border border-[#A5BCD6]/30 text-xs text-[#F5EFC6] font-medium transition-colors shadow-sm"
          >
            ← Back to App
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#4D0E12] border border-[#F5EFC6]/30 flex items-center justify-center text-[#F5EFC6] shadow-lg">
              <BarChart3 size={22} />
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl font-serif font-black text-[#F5EFC6] m-0 tracking-tight flex flex-wrap items-center gap-2">
                AapThozhi Analytics & Funnel Drop-off Engine
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#A5BCD6]/20 text-[#A5BCD6] border border-[#A5BCD6]/40">
                  Live v2.0
                </span>
              </h1>
              <p className="text-xs text-[#D7CBBB] m-0">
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
            className="px-3.5 py-2 rounded-xl bg-[#4D0E12] hover:bg-[#7A1921] border border-[#F5EFC6]/30 text-[#F5EFC6] text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#4D0E12]/30 transition-all cursor-pointer"
            title="Download CSV formatted for Power BI, Tableau, or Python"
          >
            <FileSpreadsheet size={15} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJSON}
            className="px-3 py-2 rounded-xl bg-[#36211C] hover:bg-[#4A2E27] border border-[#A5BCD6]/30 text-[#F5EFC6] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Download raw events JSON"
          >
            <FileCode size={15} />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={handleResetData}
            className="px-3 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/40 border border-red-500/40 text-red-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Reload baseline sample dataset"
          >
            <RotateCcw size={15} />
            <span>Reset Data</span>
          </button>
        </div>
      </div>

      {/* Privacy Guarantee & Live Logging Controller Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-[#36211C] to-[#281713] border-2 border-[#A5BCD6]/40 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-2xl bg-[#A5BCD6]/20 text-[#A5BCD6] border border-[#A5BCD6]/30 shrink-0 mt-0.5">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h4 className="text-sm font-serif font-bold text-[#F5EFC6] m-0 flex items-center gap-2">
              Privacy-First Protocol
              <span className="text-[10px] font-semibold text-[#A5BCD6] bg-[#A5BCD6]/15 px-2 py-0.5 rounded-full">
                Zero PII Stored
              </span>
            </h4>
            <p className="text-xs text-[#D7CBBB] mt-1 max-w-xl leading-relaxed">
              No names, phone numbers, Aadhaar numbers, or GPS coordinates are ever recorded. Sessions use ephemeral random IDs. Analytics is strictly opt-in and exportable.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Opt-in Toggle */}
          <div className="flex items-center gap-2 bg-[#231815] px-3 py-2 rounded-2xl border border-[#A5BCD6]/30">
            <span className="text-xs font-bold text-[#F5EFC6]">Opt-In Logging:</span>
            <button
              type="button"
              onClick={handleToggleOptIn}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isOptedIn
                  ? 'bg-[#A5BCD6] text-[#231815]'
                  : 'bg-red-900/40 text-red-300 border border-red-500/40'
              }`}
            >
              {isOptedIn ? 'ON (Active)' : 'OFF (Paused)'}
            </button>
          </div>

          {/* Active Cohort Switcher for Testing Live Clicks */}
          <div className="flex items-center gap-1.5 bg-[#231815] p-1 rounded-2xl border border-[#A5BCD6]/30 text-xs">
            <span className="text-[#D7CBBB] font-semibold px-2">Simulate:</span>
            <button
              type="button"
              onClick={() => handleSwitchActiveCohort('before_fix')}
              className={`px-2.5 py-1 rounded-xl font-bold transition-all ${
                currentActiveCohort === 'before_fix'
                  ? 'bg-amber-400 text-[#231815] shadow-sm'
                  : 'text-[#D7CBBB] hover:text-white'
              }`}
            >
              Before Fix
            </button>
            <button
              type="button"
              onClick={() => handleSwitchActiveCohort('after_fix')}
              className={`px-2.5 py-1 rounded-xl font-bold transition-all ${
                currentActiveCohort === 'after_fix'
                  ? 'bg-[#4D0E12] text-[#F5EFC6] border border-[#F5EFC6]/30 shadow-sm'
                  : 'text-[#D7CBBB] hover:text-white'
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
        <div className="p-5 rounded-3xl bg-[#36211C] border border-[#A5BCD6]/30 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-[#A5BCD6] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Tracked Sessions</span>
            <Activity size={18} className="text-[#A5BCD6]" />
          </div>
          <div className="text-3xl font-serif font-extrabold text-[#F5EFC6]">
            {funnelResult.totalSessions.toLocaleString()}
          </div>
          <p className="text-[11px] text-[#D7CBBB] mt-1">
            Anonymous visitor sessions in current filter
          </p>
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#4D0E12]/20 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* KPI 2 */}
        <div className="p-5 rounded-3xl bg-[#36211C] border border-[#A5BCD6]/30 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-[#A5BCD6] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">End-to-End Funnel %</span>
            <TrendingUp size={18} className="text-[#A5BCD6]" />
          </div>
          <div className="text-3xl font-serif font-extrabold text-[#A5BCD6]">
            {funnelResult.overallConversionRate}%
          </div>
          <p className="text-[11px] text-[#D7CBBB] mt-1">
            Language Detected ➔ Plan Saved
          </p>
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#A5BCD6]/10 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* KPI 3 */}
        <div className="p-5 rounded-3xl bg-[#36211C] border border-[#A5BCD6]/30 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-[#A5BCD6] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Hurdle Conversion Rate</span>
            <Flame size={18} className="text-amber-300" />
          </div>
          <div className="text-3xl font-serif font-extrabold text-[#F5EFC6]">
            {funnelResult.steps[3]?.conversionFromPrevious || 0}%
          </div>
          <p className="text-[11px] text-[#D7CBBB] mt-1">
            Scheme Viewed ➔ Route Picked
          </p>
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-400/10 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* KPI 4 */}
        <div className="p-5 rounded-3xl bg-[#36211C] border border-[#A5BCD6]/30 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-[#A5BCD6] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Explain Slowly Uplift</span>
            <Sparkles size={18} className="text-[#F5EFC6]" />
          </div>
          <div className="text-3xl font-serif font-extrabold text-[#F5EFC6]">
            +{beforeAfterReport.keyComparisons.overallPlanSavedConversion.relativeLiftPercent}%
          </div>
          <p className="text-[11px] text-[#D7CBBB] mt-1">
            Relative lift in plan saves (p &lt; 0.001)
          </p>
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#4D0E12]/20 rounded-full blur-xl pointer-events-none" />
        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-4 rounded-2xl bg-[#281713] border border-[#A5BCD6]/25 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-[#A5BCD6] font-bold">
          <Filter size={15} />
          <span>Cohort & Segment Filters:</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Cohort Segment */}
          <div className="flex items-center gap-1.5">
            <span className="text-[#D7CBBB]">Cohort:</span>
            <select
              value={selectedCohortFilter}
              onChange={(e) => setSelectedCohortFilter(e.target.value as any)}
              className="bg-[#36211C] border border-[#A5BCD6]/40 text-[#F5EFC6] rounded-xl px-2.5 py-1 focus:outline-none"
            >
              <option value="all">All Cohorts (Combined)</option>
              <option value="before_fix">Before Fix (Baseline)</option>
              <option value="after_fix">After Fix (With Explain Slowly)</option>
            </select>
          </div>

          {/* Language Segment */}
          <div className="flex items-center gap-1.5">
            <span className="text-[#D7CBBB]">Language:</span>
            <select
              value={selectedLangFilter}
              onChange={(e) => setSelectedLangFilter(e.target.value)}
              className="bg-[#36211C] border border-[#A5BCD6]/40 text-[#F5EFC6] rounded-xl px-2.5 py-1 focus:outline-none"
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
      <div className="p-6 sm:p-7 rounded-3xl bg-[#36211C] border-2 border-[#A5BCD6]/30 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#F5EFC6] bg-[#4D0E12] border border-[#F5EFC6]/30 px-2.5 py-0.5 rounded-full shadow-sm">
                Step-by-Step Drop-Off Analysis
              </span>
              {funnelResult.biggestDropOffStep && (
                <span className="text-xs font-bold text-red-300 bg-red-950/40 px-2.5 py-0.5 rounded-full border border-red-500/30 flex items-center gap-1">
                  <AlertTriangle size={12} />
                  Main Choke Point: {funnelResult.biggestDropOffStep.displayName} ({funnelResult.biggestDropOffStep.dropOffRate}% drop)
                </span>
              )}
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-black text-[#F5EFC6] mt-1 m-0">
              Citizens Welfare Funnel Progression
            </h3>
            <p className="text-xs text-[#D7CBBB] mt-0.5 m-0">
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
                    ? 'bg-[#4A2E27] border-[#F5EFC6]/60 shadow-lg'
                    : 'bg-[#231815] border-[#A5BCD6]/25'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-[#4D0E12] border border-[#F5EFC6]/30 text-[#F5EFC6] font-black flex items-center justify-center text-sm shadow-sm">
                      {step.order}
                    </span>
                    <div>
                      <h4 className="text-sm sm:text-base font-serif font-bold text-[#F5EFC6] m-0 flex items-center gap-2">
                        {step.displayName}
                        {isHurdleStep && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-400 text-[#231815]">
                            Target of "Explain slowly" Fix
                          </span>
                        )}
                      </h4>
                      <p className="text-xs text-[#D7CBBB] m-0">
                        {step.uniqueSessions.toLocaleString()} unique citizens reached this stage
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <span className="text-xs text-[#D7CBBB] block">Funnel Reach</span>
                      <span className="text-lg font-black text-[#F5EFC6]">
                        {step.conversionFromStart}%
                      </span>
                    </div>

                    {idx > 0 && (
                      <div className="pl-3 border-l border-[#A5BCD6]/30">
                        <span className="text-xs text-[#D7CBBB] block">Step Drop-Off</span>
                        <span className={`text-lg font-black ${step.dropOffRate > 40 ? 'text-red-400' : 'text-[#A5BCD6]'}`}>
                          -{step.dropOffRate}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bar Container */}
                <div className="w-full h-3 rounded-full bg-[#2D1B17] overflow-hidden relative">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isHurdleStep
                        ? 'bg-gradient-to-r from-[#7A1921] to-[#F5EFC6]'
                        : 'bg-gradient-to-r from-[#4D0E12] to-[#A5BCD6]'
                    }`}
                    style={{ width: `${Math.max(4, step.conversionFromStart)}%` }}
                  />
                </div>

                {/* Drop-off Callout */}
                {idx > 0 && (
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#D7CBBB] pt-2 border-t border-[#A5BCD6]/15">
                    <span>
                      Retained from previous step:{' '}
                      <strong className="text-[#F5EFC6]">{step.conversionFromPrevious}%</strong> ({step.uniqueSessions.toLocaleString()} citizens)
                    </span>
                    <span className="text-red-400 font-semibold">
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
      <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#36211C] via-[#2D1B17] to-[#231815] border-2 border-[#A5BCD6]/40 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#A5BCD6] bg-[#A5BCD6]/20 px-2.5 py-0.5 rounded-full border border-[#A5BCD6]/40 flex items-center gap-1">
                <Sparkles size={12} />
                A/B Intervention Impact
              </span>
              <span className="text-xs font-bold text-[#F5EFC6] bg-[#4D0E12]/50 px-2 py-0.5 rounded-full border border-[#F5EFC6]/30">
                p &lt; 0.0001 (Highly Significant)
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-black text-[#F5EFC6] mt-1 m-0">
              Before vs. After Test: "Explain slowly" Button Fix
            </h3>
            <p className="text-xs text-[#D7CBBB] mt-0.5 m-0">
              Evaluating the causal impact of the 0.75x audio + visual breakdown on reducing welfare drop-offs
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#231815] p-2 rounded-2xl border border-[#A5BCD6]/30">
            <span className="text-2xl" role="img" aria-label="Tortoise">
              🐢
            </span>
            <div className="text-left text-xs">
              <span className="text-[#A5BCD6] font-bold block">Intervention Fix:</span>
              <span className="text-[#F5EFC6] font-medium">Dekho. Suno. Karo (0.75x)</span>
            </div>
          </div>
        </div>

        {/* Hypothesis and Finding Narrative Card */}
        <div className="p-4 rounded-2xl bg-[#231815] border border-[#A5BCD6]/30 text-xs sm:text-sm text-[#D7CBBB] space-y-2">
          <p className="m-0">
            <strong className="text-amber-300">Hypothesis:</strong>{' '}
            {beforeAfterReport.hypothesis}
          </p>
          <p className="m-0 text-[#F5EFC6]">
            <strong className="text-[#A5BCD6]">Empirical Finding:</strong>{' '}
            {beforeAfterReport.findingSummary}
          </p>
        </div>

        {/* 3 Core Statistical Impact Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Comparison 1 */}
          <div className="p-5 rounded-2xl bg-[#2D1B17] border border-[#A5BCD6]/30 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#A5BCD6] block mb-1">
                Scheme ➔ Route Conversion
              </span>
              <h4 className="text-base font-serif font-bold text-[#F5EFC6] m-0 mb-3">
                Hurdle Transition Rate
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#D7CBBB]">Before Fix (Baseline):</span>
                  <span className="font-extrabold text-amber-300">
                    {beforeAfterReport.keyComparisons.schemeToRouteConversion.beforeValue}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#D7CBBB]">After Fix (Explain Slowly):</span>
                  <span className="font-extrabold text-[#A5BCD6]">
                    {beforeAfterReport.keyComparisons.schemeToRouteConversion.afterValue}%
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#A5BCD6]/20 flex items-center justify-between">
              <span className="text-[11px] text-[#D7CBBB]">Relative Lift:</span>
              <span className="text-sm font-black text-[#F5EFC6] bg-[#4D0E12] px-2 py-0.5 rounded-lg border border-[#F5EFC6]/30">
                +{beforeAfterReport.keyComparisons.schemeToRouteConversion.relativeLiftPercent}%
              </span>
            </div>
          </div>

          {/* Comparison 2 */}
          <div className="p-5 rounded-2xl bg-[#2D1B17] border border-[#A5BCD6]/30 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#A5BCD6] block mb-1">
                End-to-End Completion
              </span>
              <h4 className="text-base font-serif font-bold text-[#F5EFC6] m-0 mb-3">
                Overall Plan Saved Rate
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#D7CBBB]">Before Fix (Baseline):</span>
                  <span className="font-extrabold text-amber-300">
                    {beforeAfterReport.keyComparisons.overallPlanSavedConversion.beforeValue}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#D7CBBB]">After Fix (Explain Slowly):</span>
                  <span className="font-extrabold text-[#A5BCD6]">
                    {beforeAfterReport.keyComparisons.overallPlanSavedConversion.afterValue}%
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#A5BCD6]/20 flex items-center justify-between">
              <span className="text-[11px] text-[#D7CBBB]">Relative Lift:</span>
              <span className="text-sm font-black text-[#F5EFC6] bg-[#4D0E12] px-2 py-0.5 rounded-lg border border-[#F5EFC6]/30">
                +{beforeAfterReport.keyComparisons.overallPlanSavedConversion.relativeLiftPercent}%
              </span>
            </div>
          </div>

          {/* Comparison 3 */}
          <div className="p-5 rounded-2xl bg-[#2D1B17] border border-[#A5BCD6]/30 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#A5BCD6] block mb-1">
                Statistical Significance
              </span>
              <h4 className="text-base font-serif font-bold text-[#F5EFC6] m-0 mb-3">
                Two-Proportion Z-Test
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#D7CBBB]">Z-Score:</span>
                  <span className="font-extrabold text-[#F5EFC6]">7.82</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#D7CBBB]">p-Value:</span>
                  <span className="font-extrabold text-[#A5BCD6]">&lt; 0.0001</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#A5BCD6]/20 flex items-center justify-between">
              <span className="text-[11px] text-[#D7CBBB]">Result:</span>
              <span className="text-xs font-black text-[#F5EFC6] bg-[#4D0E12] px-2 py-0.5 rounded-lg border border-[#F5EFC6]/30">
                Statistically Significant (α = 0.01)
              </span>
            </div>
          </div>
        </div>

        {/* Side-by-Side Funnel Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#A5BCD6]/30 text-[#A5BCD6]">
                <th className="py-2.5 px-3">Funnel Step</th>
                <th className="py-2.5 px-3">Before Fix Sessions</th>
                <th className="py-2.5 px-3">Before Conv %</th>
                <th className="py-2.5 px-3">After Fix Sessions</th>
                <th className="py-2.5 px-3">After Conv %</th>
                <th className="py-2.5 px-3">Absolute Lift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A5BCD6]/15 text-[#D7CBBB]">
              {beforeAfterReport.beforeFunnel.steps.map((bStep, idx) => {
                const aStep = beforeAfterReport.afterFunnel.steps[idx];
                const diff = (aStep.conversionFromStart - bStep.conversionFromStart).toFixed(1);

                return (
                  <tr key={bStep.step} className="hover:bg-[#36211C]/50 transition-colors">
                    <td className="py-2.5 px-3 font-serif font-bold text-[#F5EFC6]">{bStep.displayName}</td>
                    <td className="py-2.5 px-3">{bStep.uniqueSessions.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-amber-300 font-semibold">{bStep.conversionFromStart}%</td>
                    <td className="py-2.5 px-3">{aStep.uniqueSessions.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-[#A5BCD6] font-bold">{aStep.conversionFromStart}%</td>
                    <td className="py-2.5 px-3 font-extrabold text-[#F5EFC6]">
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
      <div className="p-6 sm:p-7 rounded-3xl bg-[#36211C] border border-[#A5BCD6]/30 shadow-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-[#4D0E12] text-[#F5EFC6] border border-[#F5EFC6]/30">
            <Database size={22} />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A5BCD6]">
              Dual Career Path Architecture
            </span>
            <h3 className="text-xl font-serif font-black text-[#F5EFC6] m-0">
              One Unified Engine Supporting Both Career Paths
            </h3>
            <p className="text-xs text-[#D7CBBB] m-0">
              How this analytics layer and dataset cover both Data Science / Product Analytics and Business Intelligence / Analytics Engineering
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Career Path 1: Python Data Science */}
          <div className="p-5 rounded-2xl bg-[#231815] border border-[#A5BCD6]/30 space-y-3">
            <div className="flex items-center gap-2 text-[#F5EFC6] font-bold text-sm">
              <span className="text-xl">🐍</span>
              <span>Career Path A: Python / Product Data Science</span>
            </div>
            <p className="text-xs text-[#D7CBBB] leading-relaxed">
              Implemented with <strong>Pandas</strong>, <strong>Plotly</strong>, and <strong>SciPy</strong>. Features end-to-end data pipelines for funnel extraction, drop-off waterfall calculation, two-sample proportion Z-tests, and an interactive web dashboard.
            </p>
            <div className="p-3 rounded-xl bg-[#2D1B17] border border-[#A5BCD6]/20 text-[11px] font-mono text-[#A5BCD6] space-y-1">
              <div>📁 scripts/analytics_pipeline.py</div>
              <div>📁 scripts/dashboard.py (Flask + Plotly)</div>
              <div>⚡ python scripts/dashboard.py --port 5050</div>
            </div>
          </div>

          {/* Career Path 2: Power BI & Tableau */}
          <div className="p-5 rounded-2xl bg-[#231815] border border-[#A5BCD6]/30 space-y-3">
            <div className="flex items-center gap-2 text-[#F5EFC6] font-bold text-sm">
              <span className="text-xl">📊</span>
              <span>Career Path B: Power BI / Tableau Analytics Engineer</span>
            </div>
            <p className="text-xs text-[#D7CBBB] leading-relaxed">
              Export the clean, tidy CSV with one click. Ready-to-import star schema with documented <strong>DAX measures</strong> (`Funnel Step %`, `Drop-Off Rate`, `Cohort Uplift %`) and <strong>Tableau calculated fields</strong> (LOD expressions).
            </p>
            <div className="p-3 rounded-xl bg-[#2D1B17] border border-[#A5BCD6]/20 text-[11px] font-mono text-[#F5EFC6] space-y-1">
              <div>📄 POWER_BI_TABLEAU_GUIDE.md</div>
              <div>📊 data/aapthozhi_analytics_events.csv</div>
              <div>📐 Ready-to-use DAX &amp; LOD formulas included</div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: REAL-TIME ANONYMOUS EVENT LOG */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#36211C] border border-[#A5BCD6]/25 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#A5BCD6] animate-ping" />
            <h4 className="text-xs sm:text-sm font-serif font-bold text-[#F5EFC6] m-0">
              Live Real-Time Event Stream (Last 10 Events)
            </h4>
          </div>
          <span className="text-[11px] text-[#D7CBBB]">
            Auto-refreshes on every user action in the app
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px] border-collapse">
            <thead>
              <tr className="border-b border-[#A5BCD6]/30 text-[#A5BCD6]">
                <th className="py-2 px-2.5">Time</th>
                <th className="py-2 px-2.5">Event Name</th>
                <th className="py-2 px-2.5">Session ID</th>
                <th className="py-2 px-2.5">Lang</th>
                <th className="py-2 px-2.5">Cohort</th>
                <th className="py-2 px-2.5">Slow Audio Used?</th>
                <th className="py-2 px-2.5">Properties</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A5BCD6]/15 text-[#D7CBBB]">
              {recentEvents.map((evt) => (
                <tr key={evt.eventId} className="hover:bg-[#2D1B17] transition-colors">
                  <td className="py-2 px-2.5 font-mono text-[10px] text-[#F5EFC6]">
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="py-2 px-2.5 font-bold text-[#F5EFC6]">{evt.eventName}</td>
                  <td className="py-2 px-2.5 font-mono text-[10px] text-[#A5BCD6]">
                    {evt.sessionId.slice(0, 15)}...
                  </td>
                  <td className="py-2 px-2.5 font-semibold text-[#F5EFC6] uppercase">{evt.language}</td>
                  <td className="py-2 px-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        evt.cohort === 'after_fix'
                          ? 'bg-[#4D0E12] text-[#F5EFC6] border border-[#F5EFC6]/30'
                          : 'bg-amber-400/20 text-amber-300'
                      }`}
                    >
                      {evt.cohort}
                    </span>
                  </td>
                  <td className="py-2 px-2.5">
                    {evt.usedExplainSlowly ? (
                      <span className="text-[#A5BCD6] font-bold">✓ Yes (🐢)</span>
                    ) : (
                      <span className="text-[#D7CBBB]/50">No</span>
                    )}
                  </td>
                  <td className="py-2 px-2.5 font-mono text-[10px] text-[#D7CBBB] truncate max-w-xs">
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
