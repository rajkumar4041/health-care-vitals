import type { VitalStyle, VitalToTrackEnum } from "./types";

/**
 * Per-vital display config: icon, label, colors and chart axis bounds.
 *
 * NOTE on `iconSrc`: these are app-relative asset paths (e.g. `/assets/x.svg`).
 * A consumer of this package must either host those assets at the same path,
 * override the icon per card via the `iconSrc` prop on <VitalCard />, or run
 * everything through `resolveVitalIcon()` below with a base URL.
 */
export const VITALS_STYLE: Partial<Record<VitalToTrackEnum, VitalStyle>> = {
  height: { iconSrc: "/assets/height-icon.svg", label: "Height", iconColor: "#CF83FF", boxColor: "#CF83FF26", rangeMin: 0, rangeMax: 3 },
  body_fat: { iconSrc: "/assets/body-fat-icon.svg", label: "Body Fat", iconColor: "#5B3758", boxColor: "#5B375826", rangeMin: 5, rangeMax: 46 },
  pulse_rate: { iconSrc: "/assets/pulse-rate-icon.svg", label: "Pulse Rate", iconColor: "#08415C", boxColor: "#08415C26", rangeMin: 23, rangeMax: 190 },
  birth_weight: { iconSrc: "/assets/birth-weight.svg", label: "Birth Weight", iconColor: "#AD7A99", boxColor: "#AD7A9926", rangeMin: 0, rangeMax: 20 },
  cholesterole: { iconSrc: "/assets/colestrol-icon.svg", label: "Cholesterol Levels", iconColor: "#247BA0", boxColor: "#247BA026", rangeMin: 0, rangeMax: 300 },
  bmi: { iconSrc: "/assets/body-mass-icon.svg", label: "Body Mass Index", iconColor: "#C16E70", boxColor: "#C16E7026", rangeMin: 7, rangeMax: 60 },
  weight: { iconSrc: "/assets/weight-icon.svg", label: "Weight", iconColor: "#70A9A1", boxColor: "#70A9A126", rangeMin: 0, rangeMax: 450 },
  waist: { iconSrc: "/assets/waist-circumference-icon.svg", label: "Waist Circumference", iconColor: "#B7C3F3", boxColor: "#B7C3F326", rangeMin: 15, rangeMax: 200 },
  hip: { iconSrc: "/assets/hip-circumference-icon.svg", label: "Hip Circumference", iconColor: "#58B09C", boxColor: "#58B09C26", rangeMin: 15, rangeMax: 200 },
  ecg_ekg: { iconSrc: "/assets/ECG-icon.svg", label: "ECG", iconColor: "#61707D", boxColor: "#61707D26", rangeMin: 0, rangeMax: 300 },
  brain_activity: { iconSrc: "/assets/brain-activity-icon.svg", label: "Brain Activity ECG", iconColor: "#37371F", boxColor: "#37371F26", rangeMin: 0, rangeMax: 300 },
  blood_hemoglobin: { iconSrc: "/assets/blood-hemoglobin-icon.svg", label: "Blood Hemoglobin", iconColor: "#2274A5", boxColor: "#2274A526", rangeMin: 0, rangeMax: 300 },
  blood_pressure: { iconSrc: "/assets/bloodPressure.svg", label: "Blood Pressure", iconColor: "#FFBE3D", boxColor: "#FFF9EB", rangeMin: 46, rangeMax: 260 },
  blood_pressure_systolic: { iconSrc: "/assets/bloodPressure.svg", label: "Blood Pressure", iconColor: "#0277C5", boxColor: "#FFF9EB", rangeMin: 46, rangeMax: 260 },
  blood_pressure_diastolic: { iconSrc: "/assets/bloodPressure.svg", label: "Blood Pressure", iconColor: "#EF9EFF", boxColor: "#FFF9EB", rangeMin: 30, rangeMax: 170 },
  heart_rate: { iconSrc: "/assets/heartRate.svg", label: "Heart Rate", iconColor: "#2D6FC8", boxColor: "#70A9A140", rangeMin: 23, rangeMax: 190 },
  respiration_rate: { iconSrc: "/assets/respirationRate.svg", label: "Respiration Rate", iconColor: "#8538FF", boxColor: "#EDE1FF", rangeMin: 0, rangeMax: 57 },
  blood_glucose: { iconSrc: "/assets/bloodGlucose.svg", label: "Blood Glucose", iconColor: "#108608", boxColor: "#2274A515", rangeMin: 0, rangeMax: 450 },
  body_temperature: { iconSrc: "/assets/bodyTemp.svg", label: "Body Temperature", iconColor: "#00BAC7", boxColor: "#2274A515", rangeMin: 37, rangeMax: 65 },
  o2_saturation: { iconSrc: "/assets/o2-icon.svg", label: "Oxygen Saturation", iconColor: "#FF3C3C", boxColor: "#C16E7415", rangeMin: 0, rangeMax: 100 },
  carb_counter: { iconSrc: "/assets/carb-counter-icon.svg", label: "Carb Counter", iconColor: "#7C7CFF", boxColor: "#7C7CFF26", rangeMin: 0, rangeMax: 300 },
  respiratory_volume: { iconSrc: "/assets/respiratory-volume-icon.svg", label: "Respiratory Volume", iconColor: "#00C974", boxColor: "#00C97426", rangeMin: 1, rangeMax: 8 },
  peak_expiratory_flow: { iconSrc: "/assets/peek-flow.svg", label: "Peak Expiratory Flow", iconColor: "#52B2CF", boxColor: "#52B2CF26", rangeMin: 23, rangeMax: 1613 },
  forced_expiratory_volume: { iconSrc: "/assets/peek-flow.svg", label: "Forced Expiratory Volume", iconColor: "#52B2CF", boxColor: "#52B2CF26", rangeMin: 0, rangeMax: 100 },
  perfusion_index: { iconSrc: "/assets/perfusion-index.svg", label: "Perfusion Index", iconColor: "#40D9C2", boxColor: "#40D9C226", rangeMin: 0, rangeMax: 30 },
};

/** Units shown under the value on a card, keyed by vital type. */
export const UNIT_MAPPING: Partial<Record<VitalToTrackEnum, string>> = {
  weight: "(Lbs)",
  body_temperature: "(F)",
  respiratory_volume: "(ml)",
  peak_expiratory_flow: "(L/min)",
  forced_expiratory_volume: "(L)",
};

/** A unit choice for a vital input. */
export type UnitOption = { value: string; label: string };

/**
 * Selectable units per vital type, used by the input field / form. Vitals not
 * listed here have a single fixed unit and show no selector.
 */
export const VITAL_UNIT_OPTIONS: Partial<
  Record<VitalToTrackEnum, UnitOption[]>
> = {
  body_temperature: [
    { value: "c", label: "C" },
    { value: "f", label: "F" },
  ],
  weight: [
    { value: "g", label: "G" },
    { value: "kg", label: "KG" },
    { value: "lbs", label: "LBS" },
    { value: "oz", label: "OZ" },
  ],
  height: [
    { value: "ft", label: "FT" },
    { value: "ft_inch", label: "FT-INCH" },
    { value: "in", label: "INCH" },
    { value: "m", label: "M" },
  ],
  respiratory_volume: [
    { value: "l", label: "L" },
    { value: "ml", label: "ML" },
  ],
  forced_expiratory_volume: [{ value: "l", label: "L" }],
  peak_expiratory_flow: [{ value: "l/min", label: "L/min" }],
};

/** A sensible default set of manually-enterable vitals for the create form. */
export const DEFAULT_ENTERABLE_VITALS: VitalToTrackEnum[] = [
  "blood_pressure",
  "heart_rate",
  "pulse_rate",
  "respiration_rate",
  "o2_saturation",
  "blood_glucose",
  "body_temperature",
  "weight",
  "height",
  "bmi",
];

/** Human-readable labels for the vital types a care plan can track. */
export const VitalsEnum: Record<string, string> = Object.freeze({
  blood_pressure: "Blood Pressure",
  blood_glucose: "Blood Glucose",
  body_temperature: "Body Temperature",
  heart_rate: "Heart Rate",
  respiration_rate: "Respiration Rate",
  weight: "Weight",
  o2_saturation: "Oxygen Saturation (SpO2)",
  pulse_rate: "Pulse Rate",
  bmi: "Body Mass Index",
  respiratory_volume: "Respiratory Volume",
  perfusion_index: "Perfusion Index",
  peak_expiratory_flow: "Peak Expiratory Flow",
  forced_expiratory_volume: "Forced Expiratory Volume",
  height: "Height",
});

/**
 * Resolve a vital's icon path against a base URL. Use this when your assets are
 * served from somewhere other than the site root (CDN, sub-path, etc.).
 */
export function resolveVitalIcon(
  vitalType: VitalToTrackEnum,
  baseUrl = ""
): string {
  const src = VITALS_STYLE[vitalType]?.iconSrc ?? "";
  if (!baseUrl) return src;
  return `${baseUrl.replace(/\/$/, "")}${src}`;
}
