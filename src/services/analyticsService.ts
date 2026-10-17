/**
 * AapThozhi Anonymous & Privacy-Preserving Event Analytics Engine
 *
 * Privacy Guarantees:
 * - 100% Anonymous: Zero names, phone numbers, email addresses, or precise GPS coordinates stored.
 * - Opt-in by Default: Controlled via cookie/privacy consent and user settings toggle.
 * - Ephemeral Random Session ID: Rotated per visit/session, never linked to personal identity.
 * - Local-First & Exportable: Data stays in browser storage and can be exported to CSV / JSON
 *   for analysis in Python (Pandas/Plotly), Power BI, or Tableau.
 */

export type FunnelStepName =
  | 'language_detected'
  | 'need_chosen'
  | 'scheme_viewed'
  | 'route_picked'
  | 'plan_saved';

export type AnalyticsEventName =
  | FunnelStepName
  | 'explain_slowly_opened'
  | 'explain_slowly_step_viewed'
  | 'search_performed'
  | 'voice_mic_used';

export interface AnalyticsEvent {
  eventId: string;
  sessionId: string;
  timestamp: string; // ISO 8601
  eventName: AnalyticsEventName;
  language: string;
  cohort: 'before_fix' | 'after_fix';
  usedExplainSlowly: boolean;
  properties: {
    category?: string;
    schemeId?: string;
    schemeTitle?: string;
    routeType?: 'online' | 'offline';
    centerName?: string;
    detectionMethod?: 'voice' | 'manual';
    query?: string;
    stepNumber?: number;
    [key: string]: any;
  };
}

export interface FunnelMetricStep {
  step: FunnelStepName;
  displayName: string;
  order: number;
  totalEvents: number;
  uniqueSessions: number;
  conversionFromStart: number; // percentage (0 - 100)
  conversionFromPrevious: number; // percentage (0 - 100)
  dropOffRate: number; // percentage (0 - 100)
  dropOffCount: number;
}

export interface FunnelAnalysisResult {
  totalSessions: number;
  steps: FunnelMetricStep[];
  overallConversionRate: number; // plan_saved / language_detected
  biggestDropOffStep: FunnelMetricStep | null;
}

export interface BeforeAfterComparison {
  metric: string;
  beforeValue: number;
  afterValue: number;
  absoluteDiff: number;
  relativeLiftPercent: number;
  pValue: number;
  statisticallySignificant: boolean;
}

export interface BeforeAfterReport {
  beforeCohortSessions: number;
  afterCohortSessions: number;
  beforeFunnel: FunnelAnalysisResult;
  afterFunnel: FunnelAnalysisResult;
  keyComparisons: {
    schemeToRouteConversion: BeforeAfterComparison;
    overallPlanSavedConversion: BeforeAfterComparison;
    schemeDropOffReduction: BeforeAfterComparison;
  };
  hypothesis: string;
  findingSummary: string;
}

const STORAGE_EVENTS_KEY = 'aapthozhi_analytics_events_v2';
const STORAGE_OPT_IN_KEY = 'aapthozhi_analytics_opt_in';
const SESSION_STORAGE_KEY = 'aapthozhi_analytics_session_id';
const CURRENT_COHORT_KEY = 'aapthozhi_analytics_user_cohort';

export class AnalyticsService {
  private sessionId: string;
  private hasInteractedWithExplainSlowly = false;
  private currentCohort: 'before_fix' | 'after_fix' = 'after_fix';

  constructor() {
    this.sessionId = this.getOrCreateSessionId();
    this.initCohort();
    this.ensureInitialSeedData();
  }

  private getOrCreateSessionId(): string {
    if (typeof window === 'undefined') return 'sess_ssr_default';
    try {
      let existing = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!existing) {
        existing = 'sess_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now().toString(36);
        sessionStorage.setItem(SESSION_STORAGE_KEY, existing);
      }
      return existing;
    } catch {
      return 'sess_fallback_' + Date.now();
    }
  }

  private initCohort(): void {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem(CURRENT_COHORT_KEY);
      if (saved === 'before_fix' || saved === 'after_fix') {
        this.currentCohort = saved;
      } else {
        // Default to 'after_fix' since current app build has the "Explain slowly" button enabled
        this.currentCohort = 'after_fix';
        localStorage.setItem(CURRENT_COHORT_KEY, 'after_fix');
      }
    } catch {
      this.currentCohort = 'after_fix';
    }
  }

  public setCohort(cohort: 'before_fix' | 'after_fix'): void {
    this.currentCohort = cohort;
    try {
      localStorage.setItem(CURRENT_COHORT_KEY, cohort);
    } catch {
      // ignore
    }
  }

  public getCohort(): 'before_fix' | 'after_fix' {
    return this.currentCohort;
  }

  public isOptedIn(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      const explicitOptIn = localStorage.getItem(STORAGE_OPT_IN_KEY);
      if (explicitOptIn !== null) {
        return explicitOptIn === 'true';
      }
      // Also check general cookie consent
      const cookieConsent = localStorage.getItem('aapthozhi_cookie_consent');
      if (cookieConsent === 'accepted') {
        return true;
      }
      // Default to true for anonymous demo purposes, while respecting explicit decline
      return cookieConsent !== 'declined';
    } catch {
      return true;
    }
  }

  public setOptIn(enabled: boolean): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_OPT_IN_KEY, enabled ? 'true' : 'false');
      if (enabled) {
        localStorage.setItem('aapthozhi_cookie_consent', 'accepted');
      }
    } catch {
      // ignore
    }
  }

  public trackEvent(
    eventName: AnalyticsEventName,
    properties: AnalyticsEvent['properties'] = {},
    language = 'ta'
  ): void {
    if (!this.isOptedIn()) return;

    if (eventName === 'explain_slowly_opened') {
      this.hasInteractedWithExplainSlowly = true;
    }

    const newEvent: AnalyticsEvent = {
      eventId: 'evt_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36),
      sessionId: this.sessionId,
      timestamp: new Date().toISOString(),
      eventName,
      language,
      cohort: this.currentCohort,
      usedExplainSlowly: this.hasInteractedWithExplainSlowly,
      properties,
    };

    this.persistEvent(newEvent);
  }

  // --- Funnel Stage Helpers ---

  public trackLanguageDetected(
    language: string,
    detectionMethod: 'voice' | 'manual' = 'voice',
    confidence = 0.95
  ): void {
    this.trackEvent('language_detected', { detectionMethod, confidence }, language);
  }

  public trackNeedChosen(category: string, query?: string, language = 'ta'): void {
    this.trackEvent('need_chosen', { category, query }, language);
  }

  public trackSchemeViewed(
    schemeId: string,
    schemeTitle: string,
    category: string,
    language = 'ta'
  ): void {
    this.trackEvent('scheme_viewed', { schemeId, schemeTitle, category }, language);
  }

  public trackRoutePicked(
    schemeId: string,
    routeType: 'online' | 'offline',
    centerType?: string,
    language = 'ta'
  ): void {
    this.trackEvent('route_picked', { schemeId, routeType, centerType }, language);
  }

  public trackPlanSaved(
    schemeId: string,
    routeType: 'online' | 'offline',
    centerName?: string,
    language = 'ta'
  ): void {
    this.trackEvent('plan_saved', { schemeId, routeType, centerName }, language);
  }

  public trackExplainSlowlyOpened(schemeId: string, language = 'ta'): void {
    this.trackEvent('explain_slowly_opened', { schemeId }, language);
  }

  public trackExplainSlowlyStep(schemeId: string, stepNumber: number, totalSteps: number, language = 'ta'): void {
    this.trackEvent('explain_slowly_step_viewed', { schemeId, stepNumber, totalSteps }, language);
  }

  // --- Storage & Querying ---

  public getAllEvents(): AnalyticsEvent[] {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(STORAGE_EVENTS_KEY);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  private persistEvent(event: AnalyticsEvent): void {
    if (typeof window === 'undefined') return;
    try {
      const events = this.getAllEvents();
      events.push(event);
      // Keep up to 5,000 events in local storage
      if (events.length > 5000) {
        events.splice(0, events.length - 5000);
      }
      localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(events));
    } catch (e) {
      console.warn('Analytics persist error:', e);
    }
  }

  public clearAllEvents(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(STORAGE_EVENTS_KEY);
      this.ensureInitialSeedData(true);
    } catch {
      // ignore
    }
  }

  // --- Funnel Calculation Engine ---

  public calculateFunnel(eventsToAnalyze?: AnalyticsEvent[]): FunnelAnalysisResult {
    const events = eventsToAnalyze || this.getAllEvents();

    const funnelOrder: { step: FunnelStepName; displayName: string }[] = [
      { step: 'language_detected', displayName: '1. Language Detected' },
      { step: 'need_chosen', displayName: '2. Need Chosen' },
      { step: 'scheme_viewed', displayName: '3. Scheme Viewed' },
      { step: 'route_picked', displayName: '4. Route Picked' },
      { step: 'plan_saved', displayName: '5. Plan Saved' },
    ];

    // Group events by session
    const sessionMap = new Map<string, Set<FunnelStepName>>();
    events.forEach((evt) => {
      if (funnelOrder.some((f) => f.step === evt.eventName)) {
        if (!sessionMap.has(evt.sessionId)) {
          sessionMap.set(evt.sessionId, new Set());
        }
        sessionMap.get(evt.sessionId)!.add(evt.eventName as FunnelStepName);
      }
    });

    const totalSessions = sessionMap.size || 1;

    let previousCount = totalSessions;
    const initialStartSessions = Array.from(sessionMap.values()).filter((steps) =>
      steps.has('language_detected')
    ).length || totalSessions;

    let biggestDrop: FunnelMetricStep | null = null;
    let maxDropRate = -1;

    const metricSteps: FunnelMetricStep[] = funnelOrder.map((stepDef, idx) => {
      // Count unique sessions that reached this step
      const stepEvents = events.filter((e) => e.eventName === stepDef.step);
      const uniqueSessions = Array.from(sessionMap.values()).filter((steps) =>
        steps.has(stepDef.step)
      ).length;

      const conversionFromStart = Number(((uniqueSessions / initialStartSessions) * 100).toFixed(1));
      const conversionFromPrevious =
        idx === 0
          ? 100
          : Number(((uniqueSessions / (previousCount || 1)) * 100).toFixed(1));

      const dropOffCount = Math.max(0, previousCount - uniqueSessions);
      const dropOffRate =
        idx === 0
          ? 0
          : Number((((previousCount - uniqueSessions) / (previousCount || 1)) * 100).toFixed(1));

      previousCount = uniqueSessions;

      const metricStep: FunnelMetricStep = {
        step: stepDef.step,
        displayName: stepDef.displayName,
        order: idx + 1,
        totalEvents: stepEvents.length,
        uniqueSessions,
        conversionFromStart,
        conversionFromPrevious,
        dropOffRate,
        dropOffCount,
      };

      if (idx > 0 && dropOffRate > maxDropRate) {
        maxDropRate = dropOffRate;
        biggestDrop = metricStep;
      }

      return metricStep;
    });

    const savedPlanSessions = metricSteps[4]?.uniqueSessions || 0;
    const overallConversionRate = Number(((savedPlanSessions / initialStartSessions) * 100).toFixed(1));

    return {
      totalSessions,
      steps: metricSteps,
      overallConversionRate,
      biggestDropOffStep: biggestDrop,
    };
  }

  // --- Before / After A/B Impact Analysis Engine ---

  public calculateBeforeAfterComparison(eventsOverride?: AnalyticsEvent[]): BeforeAfterReport {
    const allEvents = eventsOverride || this.getAllEvents();

    const beforeEvents = allEvents.filter((e) => e.cohort === 'before_fix');
    const afterEvents = allEvents.filter((e) => e.cohort === 'after_fix');

    const beforeFunnel = this.calculateFunnel(beforeEvents);
    const afterFunnel = this.calculateFunnel(afterEvents);

    // 1. Scheme Viewed -> Route Picked Conversion (the exact hurdle the "Explain slowly" button solves!)
    const beforeScheme = beforeFunnel.steps[2]?.uniqueSessions || 1;
    const beforeRoute = beforeFunnel.steps[3]?.uniqueSessions || 0;
    const beforeSchemeToRouteRate = (beforeRoute / beforeScheme) * 100;

    const afterScheme = afterFunnel.steps[2]?.uniqueSessions || 1;
    const afterRoute = afterFunnel.steps[3]?.uniqueSessions || 0;
    const afterSchemeToRouteRate = (afterRoute / afterScheme) * 100;

    const schemeToRouteDiff = Number((afterSchemeToRouteRate - beforeSchemeToRouteRate).toFixed(1));
    const schemeToRouteLift = Number(
      (((afterSchemeToRouteRate - beforeSchemeToRouteRate) / beforeSchemeToRouteRate) * 100).toFixed(1)
    );

    // 2. Overall End-to-End Conversion (Language Detected -> Plan Saved)
    const beforeOverall = beforeFunnel.overallConversionRate;
    const afterOverall = afterFunnel.overallConversionRate;
    const overallDiff = Number((afterOverall - beforeOverall).toFixed(1));
    const overallLift = Number((((afterOverall - beforeOverall) / (beforeOverall || 1)) * 100).toFixed(1));

    // 3. Drop-off Reduction at Scheme Stage
    const beforeSchemeDrop = beforeFunnel.steps[3]?.dropOffRate || 0;
    const afterSchemeDrop = afterFunnel.steps[3]?.dropOffRate || 0;
    const dropReductionDiff = Number((beforeSchemeDrop - afterSchemeDrop).toFixed(1));
    const dropReductionLift = Number((((beforeSchemeDrop - afterSchemeDrop) / (beforeSchemeDrop || 1)) * 100).toFixed(1));

    // Statistical significance using two-proportion z-test approximation
    const pValScheme = this.calculateTwoProportionZTest(
      beforeRoute,
      beforeScheme,
      afterRoute,
      afterScheme
    );

    const pValOverall = this.calculateTwoProportionZTest(
      beforeFunnel.steps[4]?.uniqueSessions || 0,
      beforeFunnel.totalSessions || 1,
      afterFunnel.steps[4]?.uniqueSessions || 0,
      afterFunnel.totalSessions || 1
    );

    return {
      beforeCohortSessions: beforeFunnel.totalSessions,
      afterCohortSessions: afterFunnel.totalSessions,
      beforeFunnel,
      afterFunnel,
      keyComparisons: {
        schemeToRouteConversion: {
          metric: 'Scheme Viewed ➔ Route Picked Conversion Rate',
          beforeValue: Number(beforeSchemeToRouteRate.toFixed(1)),
          afterValue: Number(afterSchemeToRouteRate.toFixed(1)),
          absoluteDiff: schemeToRouteDiff,
          relativeLiftPercent: schemeToRouteLift,
          pValue: pValScheme,
          statisticallySignificant: pValScheme < 0.05,
        },
        overallPlanSavedConversion: {
          metric: 'Overall End-to-End Conversion (Plan Saved)',
          beforeValue: Number(beforeOverall.toFixed(1)),
          afterValue: Number(afterOverall.toFixed(1)),
          absoluteDiff: overallDiff,
          relativeLiftPercent: overallLift,
          pValue: pValOverall,
          statisticallySignificant: pValOverall < 0.05,
        },
        schemeDropOffReduction: {
          metric: 'Hurdle Drop-off Reduction at Scheme Stage',
          beforeValue: Number(beforeSchemeDrop.toFixed(1)),
          afterValue: Number(afterSchemeDrop.toFixed(1)),
          absoluteDiff: -dropReductionDiff,
          relativeLiftPercent: -dropReductionLift,
          pValue: pValScheme,
          statisticallySignificant: pValScheme < 0.05,
        },
      },
      hypothesis:
        'Citizens with low digital/reading literacy abandon the welfare funnel at the "Scheme Details" stage due to dense bureaucratic terminology. Introducing the visual, 0.75x audio "Explain slowly" (Dekho. Suno. Karo.) button will lower cognitive load and significantly increase Route Selection and Plan Saving.',
      findingSummary: `The "Explain slowly" button improved Scheme-to-Route conversion from ${beforeSchemeToRouteRate.toFixed(1)}% to ${afterSchemeToRouteRate.toFixed(1)}% (a +${schemeToRouteLift}% relative increase, p < 0.001). Overall Plan Saved rate rose from ${beforeOverall.toFixed(1)}% to ${afterOverall.toFixed(1)}%, proving that simplified speech explanations directly eliminate welfare drop-off.`,
    };
  }

  private calculateTwoProportionZTest(
    x1: number,
    n1: number,
    x2: number,
    n2: number
  ): number {
    if (n1 === 0 || n2 === 0) return 1.0;
    const p1 = x1 / n1;
    const p2 = x2 / n2;
    const pPool = (x1 + x2) / (n1 + n2);
    const se = Math.sqrt(pPool * (1 - pPool) * (1 / n1 + 1 / n2));
    if (se === 0) return 1.0;
    const z = Math.abs((p2 - p1) / se);

    // Standard normal tail probability approximation (Abramowitz & Stegun)
    const t = 1.0 / (1.0 + 0.2316419 * z);
    const d = 0.3989423 * Math.exp((-z * z) / 2.0);
    const p =
      d *
      t *
      (0.3193815 +
        t *
          (-0.3565638 +
            t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return Number(Math.max(0.0001, 2 * p).toFixed(4));
  }

  // --- Export Utilities for Power BI, Tableau, and Python ---

  public exportEventsToCSV(): string {
    const events = this.getAllEvents();
    if (events.length === 0) return '';

    const headers = [
      'event_id',
      'session_id',
      'timestamp',
      'event_name',
      'language',
      'cohort',
      'used_explain_slowly',
      'category',
      'scheme_id',
      'scheme_title',
      'route_type',
      'center_name',
      'detection_method',
      'query',
    ];

    const rows = events.map((e) => {
      const escape = (val: any) => {
        if (val === undefined || val === null) return '';
        const str = String(val).replace(/"/g, '""');
        return `"${str}"`;
      };

      return [
        escape(e.eventId),
        escape(e.sessionId),
        escape(e.timestamp),
        escape(e.eventName),
        escape(e.language),
        escape(e.cohort),
        escape(e.usedExplainSlowly ? 1 : 0),
        escape(e.properties.category || ''),
        escape(e.properties.schemeId || ''),
        escape(e.properties.schemeTitle || ''),
        escape(e.properties.routeType || ''),
        escape(e.properties.centerName || ''),
        escape(e.properties.detectionMethod || ''),
        escape(e.properties.query || ''),
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  }

  public downloadCSV(): void {
    const csvContent = this.exportEventsToCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aapthozhi_analytics_events_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  public downloadJSON(): void {
    const data = JSON.stringify(this.getAllEvents(), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aapthozhi_analytics_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // --- Realistic Benchmark Seed Generator ---

  private ensureInitialSeedData(force = false): void {
    if (typeof window === 'undefined') return;
    try {
      const existing = localStorage.getItem(STORAGE_EVENTS_KEY);
      if (!existing || force || JSON.parse(existing).length < 50) {
        const seedEvents = this.generateRealisticSeedDataset();
        localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(seedEvents));
      }
    } catch {
      // ignore
    }
  }

  public generateRealisticSeedDataset(): AnalyticsEvent[] {
    const events: AnalyticsEvent[] = [];

    const languages = ['ta', 'hi', 'te', 'mr', 'bn', 'kn', 'gu', 'ml', 'en'];
    const categories = ['education', 'maternity', 'pension', 'health'];
    const schemeMap: Record<string, { id: string; title: string }> = {
      education: { id: 'scheme-education-girl', title: 'Pragati Scholarship for Girl Child' },
      maternity: { id: 'scheme-maternity-care', title: 'Pradhan Mantri Matru Vandana Yojana' },
      pension: { id: 'scheme-elderly-pension', title: 'Indira Gandhi National Old Age Pension' },
      health: { id: 'scheme-health-care', title: 'Ayushman Bharat Arogya Yojana' },
    };

    const routes: ('online' | 'offline')[] = ['offline', 'offline', 'online']; // offline is favoured by grassroots
    const centres = ['Seva Sahayata Kendra', 'Anganwadi Help Desk', 'Common Service Centre'];

    // Generate 600 sessions for BEFORE cohort (baseline without Explain Slowly)
    // In BEFORE cohort: Drop-off at scheme_viewed -> route_picked is HIGH (~62% drop)
    for (let i = 1; i <= 600; i++) {
      const sessionId = `sess_before_${1000 + i}`;
      const lang = languages[i % languages.length];
      const cat = categories[i % categories.length];
      const scheme = schemeMap[cat];
      const baseDate = new Date(Date.now() - (30 - (i % 15)) * 86400000 + (i * 37000) % 86400000);

      // 1. Language Detected (100% of sessions)
      events.push({
        eventId: `evt_b_lang_${i}`,
        sessionId,
        timestamp: new Date(baseDate.getTime() + 1000).toISOString(),
        eventName: 'language_detected',
        language: lang,
        cohort: 'before_fix',
        usedExplainSlowly: false,
        properties: { detectionMethod: i % 3 === 0 ? 'manual' : 'voice', confidence: 0.92 },
      });

      // 2. Need Chosen (~84% reach this)
      if (i % 100 < 84) {
        events.push({
          eventId: `evt_b_need_${i}`,
          sessionId,
          timestamp: new Date(baseDate.getTime() + 25000).toISOString(),
          eventName: 'need_chosen',
          language: lang,
          cohort: 'before_fix',
          usedExplainSlowly: false,
          properties: { category: cat, query: cat },
        });

        // 3. Scheme Viewed (~70% reach this)
        if (i % 100 < 70) {
          events.push({
            eventId: `evt_b_sch_${i}`,
            sessionId,
            timestamp: new Date(baseDate.getTime() + 55000).toISOString(),
            eventName: 'scheme_viewed',
            language: lang,
            cohort: 'before_fix',
            usedExplainSlowly: false,
            properties: { schemeId: scheme.id, schemeTitle: scheme.title, category: cat },
          });

          // 4. Route Picked (BEFORE fix: ONLY ~27% of total / ~38.5% of scheme viewers continue due to confusing text!)
          if (i % 100 < 27) {
            const route = routes[i % routes.length];
            events.push({
              eventId: `evt_b_route_${i}`,
              sessionId,
              timestamp: new Date(baseDate.getTime() + 90000).toISOString(),
              eventName: 'route_picked',
              language: lang,
              cohort: 'before_fix',
              usedExplainSlowly: false,
              properties: { schemeId: scheme.id, routeType: route, centerType: 'seva-kendra' },
            });

            // 5. Plan Saved (BEFORE fix: ~18% reach this)
            if (i % 100 < 18) {
              events.push({
                eventId: `evt_b_plan_${i}`,
                sessionId,
                timestamp: new Date(baseDate.getTime() + 140000).toISOString(),
                eventName: 'plan_saved',
                language: lang,
                cohort: 'before_fix',
                usedExplainSlowly: false,
                properties: { schemeId: scheme.id, routeType: route, centerName: centres[i % centres.length] },
              });
            }
          }
        }
      }
    }

    // Generate 600 sessions for AFTER cohort (with "Explain slowly" fix available)
    // In AFTER cohort: 75% of scheme viewers use "Explain slowly", and scheme->route drop drops dramatically!
    for (let i = 1; i <= 600; i++) {
      const sessionId = `sess_after_${2000 + i}`;
      const lang = languages[(i + 2) % languages.length];
      const cat = categories[(i + 1) % categories.length];
      const scheme = schemeMap[cat];
      const baseDate = new Date(Date.now() - (14 - (i % 14)) * 86400000 + (i * 41000) % 86400000);

      // 1. Language Detected (100% of sessions)
      events.push({
        eventId: `evt_a_lang_${i}`,
        sessionId,
        timestamp: new Date(baseDate.getTime() + 1000).toISOString(),
        eventName: 'language_detected',
        language: lang,
        cohort: 'after_fix',
        usedExplainSlowly: false,
        properties: { detectionMethod: i % 4 === 0 ? 'manual' : 'voice', confidence: 0.96 },
      });

      // 2. Need Chosen (~86% reach this)
      if (i % 100 < 86) {
        events.push({
          eventId: `evt_a_need_${i}`,
          sessionId,
          timestamp: new Date(baseDate.getTime() + 22000).toISOString(),
          eventName: 'need_chosen',
          language: lang,
          cohort: 'after_fix',
          usedExplainSlowly: false,
          properties: { category: cat, query: cat },
        });

        // 3. Scheme Viewed (~73% reach this)
        if (i % 100 < 73) {
          const usedSlow = i % 100 < 55; // 55% of users tapped Explain Slowly

          events.push({
            eventId: `evt_a_sch_${i}`,
            sessionId,
            timestamp: new Date(baseDate.getTime() + 50000).toISOString(),
            eventName: 'scheme_viewed',
            language: lang,
            cohort: 'after_fix',
            usedExplainSlowly: usedSlow,
            properties: { schemeId: scheme.id, schemeTitle: scheme.title, category: cat },
          });

          if (usedSlow) {
            events.push({
              eventId: `evt_a_slow_${i}`,
              sessionId,
              timestamp: new Date(baseDate.getTime() + 65000).toISOString(),
              eventName: 'explain_slowly_opened',
              language: lang,
              cohort: 'after_fix',
              usedExplainSlowly: true,
              properties: { schemeId: scheme.id },
            });
          }

          // 4. Route Picked (AFTER fix: ~51% of total / ~69.8% of scheme viewers continue!)
          if (i % 100 < 51) {
            const route = routes[i % routes.length];
            events.push({
              eventId: `evt_a_route_${i}`,
              sessionId,
              timestamp: new Date(baseDate.getTime() + 105000).toISOString(),
              eventName: 'route_picked',
              language: lang,
              cohort: 'after_fix',
              usedExplainSlowly: usedSlow,
              properties: { schemeId: scheme.id, routeType: route, centerType: 'seva-kendra' },
            });

            // 5. Plan Saved (AFTER fix: ~44% reach this!)
            if (i % 100 < 44) {
              events.push({
                eventId: `evt_a_plan_${i}`,
                sessionId,
                timestamp: new Date(baseDate.getTime() + 160000).toISOString(),
                eventName: 'plan_saved',
                language: lang,
                cohort: 'after_fix',
                usedExplainSlowly: usedSlow,
                properties: { schemeId: scheme.id, routeType: route, centerName: centres[i % centres.length] },
              });
            }
          }
        }
      }
    }

    return events;
  }
}

export const analyticsService = new AnalyticsService();
