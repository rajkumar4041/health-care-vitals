import type {
  ReadingColor,
  Vital,
  VitalAlertResponse,
  VitalToTrackEnum,
} from "./types";

/**
 * Maps a vital reading value to a color band using the patient's configured
 * alert ranges. Shared by the cards, charts and any table so the same
 * thresholds are applied everywhere.
 *
 * @param patientAlertRanges the patient's vital alert ranges
 * @param val the reading value
 * @param vitalType the vital type key
 */
export function getVitalReadingColor(
  patientAlertRanges: VitalAlertResponse[] | undefined,
  val: number,
  vitalType: string
): ReadingColor {
  let vitalAlertRes;
  if (vitalType === "blood_pressure") {
    vitalAlertRes = patientAlertRanges?.find(
      (ele) => ele.vital_type === "blood_pressure_systolic"
    );
  } else {
    vitalAlertRes = patientAlertRanges?.find(
      (ele) => ele.vital_type === vitalType
    );
  }

  if (!vitalAlertRes || !val) return "blue";

  const { min, min_normal, max_normal, max } = vitalAlertRes;
  if (val >= +min_normal && val <= +max_normal) return "green";

  if ((val >= +min && val < +min_normal) || (val <= +max && val > +max_normal))
    return "orange";

  return "red";
}

export const VITALS_TO_ROUND_UP: VitalToTrackEnum[] = [
  "blood_glucose",
  "blood_pressure",
  "blood_pressure_systolic",
  "blood_pressure_diastolic",
  "body_temperature",
  "heart_rate",
  "respiration_rate",
  "o2_saturation",
  "pulse_rate",
  "hip",
  "waist",
  "cholesterole",
  "ecg_ekg",
  "respiratory_volume",
];

export function formatVital(value: number, type: VitalToTrackEnum) {
  if (type === "respiratory_volume" || type === "body_temperature") {
    return value;
  } else if (VITALS_TO_ROUND_UP.includes(type)) {
    return Math.round(value);
  } else {
    return value?.toFixed(2);
  }
}

export const CONVERSION_FACTOR_STANDARD: {
  [a: string]: { [b: string]: number };
} = {
  weight: {
    kg: 2.20462,
    g: 0.00220462,
    lbs: 1,
    oz: 0.0625,
  },
  height: {
    m: 1,
    ft: 0.3048,
    inch: 0.0254,
  },
  hip: {
    cm: 1,
    m: 100,
    ft: 30.48,
    inch: 2.54,
  },
  ecg_ekg: {
    MS: 1,
  },
  respiratory_volume: {
    l: 1,
    ml: 1e-3,
  },
};

/**
 * @param vital a raw vital reading
 * @returns the same reading converted to its standard unit and value
 */
export function convertVitalUnitToStandard(vital: Vital): Vital {
  if (vital.unit === "f")
    return {
      ...vital,
      value: ((+(vital.value ?? 0) - 32) / 1.79999999).toFixed(4),
      unit: "c",
    };
  if (!Object.keys(CONVERSION_FACTOR_STANDARD).includes(vital.type ?? "xyz"))
    return { ...vital, value: (+(vital.value || 0)).toFixed(4) };

  // handle this special case for foot.inches convert into meter
  if (vital.type === "height" && vital.unit === "ft_inch") {
    const [feet, inches] = (vital.value ?? "0").split(".");

    const feetToMeters =
      parseFloat(feet) * CONVERSION_FACTOR_STANDARD.height.ft;
    const inchesToMeters =
      parseFloat(inches) * CONVERSION_FACTOR_STANDARD.height.inch;

    return {
      ...vital,
      value: (feetToMeters + inchesToMeters).toFixed(4),
      unit: "m",
    };
  }

  return {
    ...vital,
    unit: Object.entries(
      CONVERSION_FACTOR_STANDARD[vital.type ?? "weight"]
    ).find((vtl) => vtl[1] === 1)?.[0],

    value: (
      +(vital.value ?? 0) *
      (CONVERSION_FACTOR_STANDARD?.[vital.type ?? "weight"]?.[
        vital.unit ?? "kg"
      ] ?? 1)
    ).toFixed(4),
  };
}

export function convertWeightToLBS(
  val: string | number | undefined | null
): string {
  if (val === undefined || val === null || isNaN(Number(val))) return "-";
  return (+val * 2.20462).toFixed(2);
}

export function convertTemperatureToFarenheit(
  value: string | number | undefined | null
) {
  if (value === undefined || value === null || isNaN(Number(value))) return "-";
  const temperatureValue = Number(value);
  const farenheitValue = temperatureValue * (9 / 5) + 32;
  return farenheitValue.toFixed(2);
}

export function convertLiterToMilliliter(value: string | number) {
  if (value === undefined || value === null || isNaN(Number(value))) return "-";
  const vitalValue = Number(value);
  const milliliterValue = vitalValue * 1000;
  return Math.round(milliliterValue);
}

export function convertTemperatureToCelsius(value: number) {
  if (value === undefined || value === null) return "-";
  const temperatureValue = Number(value);
  const celsiusValue = (temperatureValue - 32) * (5 / 9);
  return celsiusValue.toFixed(3);
}

export function convertMilliliterToLiter(value: number) {
  const respiratoryValue = value * 0.001;
  return respiratoryValue.toFixed(3);
}

export function convertWeightToKilograms(value: number) {
  const weightValue = value * 0.453592;
  return weightValue.toFixed(3);
}

/**
 * Calculate BMI (Body Mass Index)
 * @param weight Weight in kilograms
 * @param height Height in meters
 * @returns Body Mass Index (BMI)
 */
export function calculateBMI(weight: number, height: number): number {
  return weight / Math.pow(height, 2);
}

export const BMI_CALC_CONVERSION_FACTOR: {
  [a: string]: { [b: string]: number };
} = {
  weight: {
    kg: 1,
    g: 1e-3,
    lbs: 0.4535924,
    oz: 0.02834952,
  },
  height: {
    m: 1,
    ft: 0.3048,
    inch: 0.0254,
  },
};
