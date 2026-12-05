export type InsightSummary = {
  headline: string;
  summary: string;
  working: string[];
  attention: string[];
  recommendations: { channel: string; text: string }[];
  next_actions: string[];
};

export type Insight = {
  id: string;
  summary: InsightSummary;
  source: "ai" | "rules";
  model: string | null;
  created_at: string;
  period_label: string;
  compare_label: string;
};

/*
  The live product saves each generated summary to the database and reads the latest one back
  for the selected period. The demo has no database: the summary is composed on the fly from
  the period's own figures in `@/demo/insights`, so it can never disagree with them.
*/
