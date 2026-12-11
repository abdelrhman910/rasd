export type BuildingTypeKey =
  | 'residential'
  | 'commercial'
  | 'school'
  | 'university'
  | 'hospital'
  | 'hotel'
  | 'other';

export type ForecastScenario = 'low' | 'base' | 'high';
export type ForecastTabId = 'map' | 'compare' | 'trends' | 'accuracy';
export type MapViewMode = 'type' | 'year';
export type EvalSetId = 'validation_R7' | 'backtest_R8_one_step' | 'backtest_R8_recursive';
export type AccuracyModelKey = 'baseline' | 'CA' | 'ConvLSTM' | 'Hybrid';

export interface GrowthMeta {
  synthetic_demo: boolean;
  warning: string;
  region: string;
  observed_years: number[];
  forecast_years: number[];
  scenarios: ForecastScenario[];
  scenario_multiplier: Record<ForecastScenario, number>;
  forecast_model: string;
  extent_m: [number, number];
  grid_px: number;
  pixel_m: number;
  coordinates: string;
}

export interface BuildingTypeMeta {
  key: BuildingTypeKey;
  color: string;
}

export interface MapContext {
  road_width_m: number;
  horizontal_roads_y: number[];
  vertical_roads_x: number[];
  parks: [number, number, number, number][];
  restricted: [number, number, number, number][];
}

export interface ObservedBuilding {
  id: string;
  type: BuildingTypeKey;
  year: number;
  rect: [number, number, number, number];
  area: number;
}

export interface PredictedBuilding extends ObservedBuilding {
  location_score: number;
  type_score: number | null;
  type_method: 'learned_type' | 'planned_use_constraint' | string;
}

export type MapBuilding = ObservedBuilding & {
  status: 'observed' | 'predicted';
  location_score?: number;
  type_score?: number | null;
  type_method?: string;
};

export interface YearCounts {
  existing: number;
  new: number;
  total: number;
  growth_pct_area: number;
  total_by_type: Record<BuildingTypeKey, number>;
  new_by_type: Record<BuildingTypeKey, number>;
  requested_new?: number;
  unallocated?: number;
  mean_location_score?: number;
}

export type AccuracyMetricKey =
  | 'F1'
  | 'Precision'
  | 'Recall'
  | 'FoM_IoU'
  | 'Kappa'
  | 'lot_recall'
  | 'matched_type_accuracy'
  | 'count_error'
  | 'growth_pct_error'
  | 'type_count_MAE';

export interface AccuracyRow {
  model: AccuracyModelKey;
  year: number;
  actual_buildings: number;
  predicted_buildings: number;
  lot_hits: number;
  actual_by_type: Record<BuildingTypeKey, number>;
  predicted_by_type: Record<BuildingTypeKey, number>;
  horizon_years?: number;
  FoM_IoU: number;
  Precision: number;
  Recall: number;
  F1: number;
  Kappa: number;
  count_error: number;
  growth_pct_error: number;
  lot_recall: number;
  matched_type_accuracy: number | null;
  type_count_MAE: number;
}

export interface AccuracySection {
  metric_help: Record<AccuracyMetricKey, string>;
  higher_is_better: AccuracyMetricKey[];
  lower_is_better_abs: AccuracyMetricKey[];
  models: AccuracyModelKey[];
  model_help: Record<AccuracyModelKey, string>;
  validation_R7: AccuracyRow[];
  backtest_R8_one_step: AccuracyRow[];
  backtest_R8_recursive: AccuracyRow[];
}

export interface GrowthDashboardData {
  meta: GrowthMeta;
  types: BuildingTypeMeta[];
  context: MapContext;
  observed_buildings: ObservedBuilding[];
  predicted_buildings: Record<ForecastScenario, PredictedBuilding[]>;
  counts_observed_by_year: Record<string, YearCounts>;
  counts_forecast: Record<ForecastScenario, Record<string, YearCounts>>;
  accuracy: AccuracySection;
}
