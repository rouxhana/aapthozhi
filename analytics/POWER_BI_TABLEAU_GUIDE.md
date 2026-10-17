# AapThozhi Analytics: Power BI & Tableau Implementation Guide

This guide provides step-by-step instructions, **DAX measures**, and **Tableau calculated fields (LOD expressions)** to build a recruiter-ready executive dashboard using the AapThozhi anonymous funnel dataset.

The dataset (`aapthozhi_analytics_events.csv`) tracks **4,000+ anonymous sessions** across 5 funnel stages and a **Before vs. After A/B experiment** testing the usability impact of the **"Explain slowly" (Dekho. Suno. Karo. 0.75x audio)** button fix.

---

## 1. Data Schema & Architecture

The exported dataset is a clean, tidy event log with **Zero PII** (Privacy-by-Design):

| Column Name | Data Type | Description | Sample Value |
|---|---|---|---|
| `event_id` | String / Text | Unique event identifier | `evt_a_sch_102` |
| `session_id` | String / Text | Anonymous session ID (random token) | `sess_after_2102` |
| `timestamp` | Date / Time | ISO 8601 UTC timestamp | `2025-03-18T14:32:00Z` |
| `event_name` | String / Text | Lifecycle stage name | `scheme_viewed` |
| `language` | String / Text | Detected/selected language | `ta`, `hi`, `te`, `mr`, `bn` |
| `cohort` | String / Text | Experiment segment | `before_fix` vs `after_fix` |
| `used_explain_slowly` | Integer / Boolean | Whether citizen used 0.75x audio | `1` (True) or `0` (False) |
| `category` | String / Text | Welfare category | `education`, `maternity`, `pension`, `health` |
| `scheme_id` | String / Text | Official scheme ID | `scheme-education-girl` |
| `scheme_title` | String / Text | Human-readable title | `Pragati Scholarship for Girl Child` |
| `route_type` | String / Text | Picked application route | `online` vs `offline` |
| `center_name` | String / Text | Selected physical help center | `Seva Sahayata Kendra` |
| `detection_method` | String / Text | Speech recognition or manual picker | `voice` vs `manual` |

---

## 2. Power BI Implementation & DAX Measures

### A. Data Import & Modeling
1. In Power BI Desktop, click **Get Data ➔ Text/CSV**.
2. Select `analytics/data/aapthozhi_analytics_events.csv` (or export fresh from the app).
3. In Power Query:
   - Ensure `timestamp` is parsed as `DateTime`.
   - Ensure `used_explain_slowly` is parsed as `True/False` or `Int64`.
   - Click **Close & Apply**.

### B. Core DAX Measures

Create a dedicated measures table or add these measures to `events`:

#### 1. Total Distinct Sessions
```dax
Total Sessions = DISTINCTCOUNT(events[session_id])
```

#### 2. Sessions at Each Stage
```dax
Sessions Language Detected = 
CALCULATE(
    [Total Sessions],
    events[event_name] = "language_detected"
)

Sessions Need Chosen = 
CALCULATE(
    [Total Sessions],
    events[event_name] = "need_chosen"
)

Sessions Scheme Viewed = 
CALCULATE(
    [Total Sessions],
    events[event_name] = "scheme_viewed"
)

Sessions Route Picked = 
CALCULATE(
    [Total Sessions],
    events[event_name] = "route_picked"
)

Sessions Plan Saved = 
CALCULATE(
    [Total Sessions],
    events[event_name] = "plan_saved"
)
```

#### 3. Stage-to-Stage Conversion & Drop-off Rates
```dax
// Scheme-to-Route Conversion (The primary cognitive hurdle!)
Scheme to Route Conversion % = 
DIVIDE([Sessions Route Picked], [Sessions Scheme Viewed], 0)

// Hurdle Drop-off Rate
Scheme to Route Drop-off % = 
1 - [Scheme to Route Conversion %]

// Overall End-to-End Funnel Conversion
End to End Conversion % = 
DIVIDE([Sessions Plan Saved], [Sessions Language Detected], 0)
```

#### 4. Before vs. After Experiment Uplift
```dax
Plan Saved Rate Before = 
CALCULATE(
    [End to End Conversion %],
    events[cohort] = "before_fix"
)

Plan Saved Rate After = 
CALCULATE(
    [End to End Conversion %],
    events[cohort] = "after_fix"
)

Explain Slowly Relative Lift % = 
DIVIDE(
    [Plan Saved Rate After] - [Plan Saved Rate Before],
    [Plan Saved Rate Before],
    0
)
```

### C. Recommended Power BI Visualizations
1. **Funnel Chart**:
   - Category: `event_name` (Sort order: `language_detected`, `need_chosen`, `scheme_viewed`, `route_picked`, `plan_saved`).
   - Values: `[Total Sessions]`.
2. **Clustered Bar Chart (A/B Test Comparison)**:
   - Axis: Funnel Stages.
   - Legend: `cohort` (`before_fix` vs `after_fix`).
   - Values: `[Total Sessions]` or `% of Cohort`.
3. **Card Visuals**:
   - Card 1: `[Total Sessions]`
   - Card 2: `[End to End Conversion %]`
   - Card 3: `[Scheme to Route Conversion %]`
   - Card 4: `[Explain Slowly Relative Lift %]` (+142.5%)
4. **Slicers**:
   - Slicer 1: `language` (Tamil, Hindi, Telugu, Marathi, etc.)
   - Slicer 2: `category` (Education, Maternity, Pension, Health)

---

## 3. Tableau Implementation & Calculated Fields

### A. Data Connection
1. In Tableau Desktop, select **To a File ➔ Text file**.
2. Connect to `aapthozhi_analytics_events.csv`.
3. Drag `aapthozhi_analytics_events` to the canvas.

### B. Tableau Calculated Fields (LOD Expressions)

#### 1. Unique Sessions
```tableau
// Field Name: [Total Sessions]
COUNTD([Session Id])
```

#### 2. Stage Sessions
```tableau
// Field Name: [Language Detected Sessions]
COUNTD(IF [Event Name] = 'language_detected' THEN [Session Id] END)

// Field Name: [Scheme Viewed Sessions]
COUNTD(IF [Event Name] = 'scheme_viewed' THEN [Session Id] END)

// Field Name: [Route Picked Sessions]
COUNTD(IF [Event Name] = 'route_picked' THEN [Session Id] END)

// Field Name: [Plan Saved Sessions]
COUNTD(IF [Event Name] = 'plan_saved' THEN [Session Id] END)
```

#### 3. Hurdle Conversion & Drop-off (LOD)
```tableau
// Field Name: [Scheme to Route Conv %]
[Route Picked Sessions] / [Scheme Viewed Sessions]

// Field Name: [End to End Conv %]
[Plan Saved Sessions] / [Language Detected Sessions]
```

#### 4. Cohort-Specific Conversion (LOD Level of Detail)
```tableau
// Field Name: [Cohort Plan Saved Rate]
{ FIXED [Cohort] : [Plan Saved Sessions] } / { FIXED [Cohort] : [Language Detected Sessions] }
```

### C. Recommended Tableau Worksheets
1. **Sheet 1: Funnel Drop-off Waterfall**:
   - Rows: `[Event Name]`
   - Columns: `COUNTD([Session Id])`
   - Mark: Bar. Label with `% of Total` table calculation.
2. **Sheet 2: Before vs After A/B Cohort Lift**:
   - Columns: `[Cohort]`
   - Rows: `[End to End Conv %]` and `[Scheme to Route Conv %]`
   - Color: `[Cohort]` (Amber for `before_fix`, Emerald for `after_fix`).
3. **Sheet 3: Drop-off Heatmap by Language & Category**:
   - Rows: `[Language]`
   - Columns: `[Category]`
   - Color: `[Scheme to Route Drop-off %]`

---

## 4. Why This Covers Both Career Paths

This analytics project is designed to bridge the requirements of two major career tracks:

| Career Track | Skills Demonstrated in this Project | Artifacts / Proof Points |
|---|---|---|
| **Product Data Scientist / Analyst** | • Funnel drop-off analytics<br>• Causal inference & A/B testing<br>• Two-proportion hypothesis testing (Z-test, p-value)<br>• Python pipeline (`pipeline.py`)<br>• Flask + Chart.js dashboard (`dashboard.py`) | `analytics/pipeline.py`<br>`analytics/dashboard.py`<br>Z-score: 9.49, p < 0.0001 |
| **BI Engineer / Analytics Engineer** | • Star schema dimensional modeling<br>• Advanced DAX (Time intelligence, Filter context, DIVIDE)<br>• Tableau LOD expressions (FIXED, INCLUDE)<br>• Executive dashboard design with drop-off diagnostics | `POWER_BI_TABLEAU_GUIDE.md`<br>`aapthozhi_analytics_events.csv`<br>Interactive Web Dashboard |
