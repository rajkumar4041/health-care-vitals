/**
 * Local, self-contained vital types. The package does NOT depend on the app's
 * generated OpenAPI SDK — these mirror the shapes the vitals UI needs so the
 * components stay portable. Data is always passed in from the outside.
 */

/** Every vital type the UI knows how to render. */
export const VitalToTrackEnum = {
  BloodPressure: "blood_pressure",
  BloodPressureSystolic: "blood_pressure_systolic",
  BloodPressureDiastolic: "blood_pressure_diastolic",
  BloodGlucose: "blood_glucose",
  BodyTemperature: "body_temperature",
  HeartRate: "heart_rate",
  RespirationRate: "respiration_rate",
  Height: "height",
  Weight: "weight",
  BodyFat: "body_fat",
  CarbCounter: "carb_counter",
  O2Saturation: "o2_saturation",
  PulseRate: "pulse_rate",
  BirthWeight: "birth_weight",
  Cholesterole: "cholesterole",
  Bmi: "bmi",
  Waist: "waist",
  Hip: "hip",
  EcgEkg: "ecg_ekg",
  BrainActivity: "brain_activity",
  RespiratoryVolume: "respiratory_volume",
  BloodHemoglobin: "blood_hemoglobin",
  PerfusionIndex: "perfusion_index",
  PeakExpiratoryFlow: "peak_expiratory_flow",
  ForcedExpiratoryVolume: "forced_expiratory_volume",
} as const;

export type VitalToTrackEnum =
  (typeof VitalToTrackEnum)[keyof typeof VitalToTrackEnum];

/** Color band a reading falls into once compared against its alert ranges. */
export type ReadingColor = "green" | "orange" | "red" | "blue";

/** Static display config for a single vital type (icon, label, colors, axis bounds). */
export type VitalStyle = {
  iconSrc: string;
  label: string;
  iconColor: string;
  boxColor: string;
  rangeMin: number;
  rangeMax: number;
};

/** A single raw vital reading. */
export interface Vital {
  type?: VitalToTrackEnum;
  value?: string | null;
  unit?: string;
}

/** Alert thresholds for one vital type. */
export interface VitalAlertResponse {
  vital_type: string;
  min: number | string;
  min_normal: number | string;
  max_normal: number | string;
  max: number | string;
}

/** Normal/critical range used by the chart to shade the reference band and color dots. */
export interface VitalRange {
  min: number;
  max: number;
  min_normal: number;
  max_normal: number;
}

/** One point on the trend chart. */
export interface VitalRecord {
  recorded_at: string;
  value: number;
  diastolic?: number | null;
  pulse_rate?: number | null;
  [key: string]: unknown;
}

/**
 * The data the trend chart renders. The consumer fetches this however they like
 * (REST, TanStack Query, GraphQL, a mock) and passes it straight in.
 */
export interface VitalChartData {
  records: VitalRecord[];
  vital_ranges: VitalRange & { diastolic?: VitalRange };
  average_value?: number | string;
  average_diastolic?: number | string;
}

/** The editable value of a single vital input (controlled via VitalField). */
export interface VitalFieldValue {
  value?: string;
  unit?: string;
  /** Diastolic reading — blood pressure only. */
  diastolic?: string;
  /** Pulse reading — blood pressure / oxygen saturation. */
  pulse_rate?: string;
}

/** One submitted reading emitted by CreateVitalForm. */
export interface VitalFormEntry {
  type: VitalToTrackEnum;
  value: string;
  unit?: string;
  diastolic?: string;
  pulse_rate?: string;
  recorded_at?: string;
}

/** The latest-reading payload a VitalCard renders. */
export interface VitalCardData {
  id: number | null;
  value: string;
  recorded_at: string;
  unit: string;
  status: string;
  change_per: number;
  pulse_rate?: number;
}
