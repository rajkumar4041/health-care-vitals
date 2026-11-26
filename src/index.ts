// Components
export { VitalCard, default as VitalCardDefault } from "./components/VitalCard";
export type { VitalCardProps } from "./components/VitalCard";

export {
  VitalCardGrid,
  default as VitalCardGridDefault,
} from "./components/VitalCardGrid";
export type {
  VitalCardGridProps,
  VitalGridItem,
} from "./components/VitalCardGrid";

export { VitalChart, default as VitalChartDefault } from "./components/VitalChart";
export type {
  VitalChartProps,
  VitalChartSeries,
} from "./components/VitalChart";

export { VitalField, default as VitalFieldDefault } from "./components/VitalField";
export type { VitalFieldProps } from "./components/VitalField";

export {
  CreateVitalForm,
  default as CreateVitalFormDefault,
} from "./components/CreateVitalForm";
export type { CreateVitalFormProps } from "./components/CreateVitalForm";

// Constants & config
export {
  DEFAULT_ENTERABLE_VITALS,
  UNIT_MAPPING,
  VITAL_UNIT_OPTIONS,
  VITALS_STYLE,
  VitalsEnum,
  resolveVitalIcon,
} from "./constants";
export type { UnitOption } from "./constants";

// Utilities
export {
  BMI_CALC_CONVERSION_FACTOR,
  CONVERSION_FACTOR_STANDARD,
  VITALS_TO_ROUND_UP,
  calculateBMI,
  convertLiterToMilliliter,
  convertMilliliterToLiter,
  convertTemperatureToCelsius,
  convertTemperatureToFarenheit,
  convertVitalUnitToStandard,
  convertWeightToKilograms,
  convertWeightToLBS,
  formatVital,
  getVitalReadingColor,
} from "./utils";

// Types
export { VitalToTrackEnum } from "./types";
export type {
  ReadingColor,
  Vital,
  VitalAlertResponse,
  VitalCardData,
  VitalChartData,
  VitalFieldValue,
  VitalFormEntry,
  VitalRange,
  VitalRecord,
  VitalStyle,
} from "./types";
