import { Box, Button, Group, SimpleGrid, TextInput } from "@mantine/core";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  DEFAULT_ENTERABLE_VITALS,
  VITAL_UNIT_OPTIONS,
  VITALS_STYLE,
} from "../constants";
import type {
  VitalFieldValue,
  VitalFormEntry,
  VitalToTrackEnum,
} from "../types";
import { VitalField } from "./VitalField";

type FormValues = Record<string, VitalFieldValue>;

export interface CreateVitalFormProps {
  /** Which vitals to render inputs for (defaults to DEFAULT_ENTERABLE_VITALS). */
  vitalTypes?: VitalToTrackEnum[];
  /** Seed values keyed by vital type. */
  initialValues?: Partial<Record<VitalToTrackEnum, VitalFieldValue>>;
  /**
   * Called with the non-empty readings on submit. The package performs NO
   * network calls — you own persistence here.
   */
  onSubmit: (entries: VitalFormEntry[]) => void | Promise<void>;
  onCancel?: () => void;
  /** Show a form-level "recorded at" datetime applied to every entry. */
  showRecordedAt?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  /** Drives the submit button's loading state (the parent owns async state). */
  isSubmitting?: boolean;
  /** Grid columns for the field layout (default 2). */
  cols?: number;
}

const isNum = (v?: string) =>
  v !== undefined && v !== "" && !isNaN(Number(v));

const defaultUnitFor = (vitalType: VitalToTrackEnum) =>
  VITAL_UNIT_OPTIONS[vitalType]?.[0]?.value;

/** Build a Yup schema that range-checks any filled-in reading. */
function buildSchema(vitalTypes: VitalToTrackEnum[]) {
  const shape: Record<string, Yup.AnySchema> = {};

  for (const type of vitalTypes) {
    const style = VITALS_STYLE[type];
    const isBp = type.includes("blood_pressure");

    const numberInRange = (fieldLabel: string) =>
      Yup.string()
        .nullable()
        .test("is-number", `${fieldLabel} must be a number`, (v) =>
          v === undefined || v === "" ? true : !isNaN(Number(v))
        )
        .test("in-range", `${fieldLabel} is out of range`, (v) => {
          if (v === undefined || v === "" || !style) return true;
          const n = Number(v);
          return n >= style.rangeMin && n <= style.rangeMax;
        });

    shape[type] = Yup.object({
      value: numberInRange(isBp ? "Systolic" : style?.label ?? "Value"),
      diastolic: isBp
        ? Yup.string()
            .nullable()
            .test("is-number", "Diastolic must be a number", (v) =>
              v === undefined || v === "" ? true : !isNaN(Number(v))
            )
        : Yup.string().nullable(),
      pulse_rate: Yup.string()
        .nullable()
        .test("is-number", "Pulse must be a number", (v) =>
          v === undefined || v === "" ? true : !isNaN(Number(v))
        ),
      unit: Yup.string().nullable(),
    });
  }

  return Yup.object(shape);
}

/**
 * A complete, decoupled "add vitals" form covering every supported vital type
 * with per-vital units and range validation. Collects input, validates with
 * Yup, and hands the non-empty readings to `onSubmit`. No API calls happen
 * inside — wire persistence in your own handler.
 */
export const CreateVitalForm = ({
  vitalTypes = DEFAULT_ENTERABLE_VITALS,
  initialValues,
  onSubmit,
  onCancel,
  showRecordedAt = false,
  submitLabel = "Save vitals",
  cancelLabel = "Cancel",
  isSubmitting,
  cols = 2,
}: CreateVitalFormProps) => {
  const seeded: FormValues = {};
  for (const type of vitalTypes) {
    seeded[type] = {
      unit: defaultUnitFor(type),
      ...(initialValues?.[type] ?? {}),
    };
  }

  const formik = useFormik<{ vitals: FormValues; recorded_at?: string }>({
    initialValues: { vitals: seeded, recorded_at: "" },
    validationSchema: Yup.object({ vitals: buildSchema(vitalTypes) }),
    onSubmit: async (values) => {
      const entries: VitalFormEntry[] = vitalTypes
        .map((type) => {
          const v = values.vitals[type] ?? {};
          if (!isNum(v.value)) return null;
          return {
            type,
            value: String(v.value),
            unit: v.unit,
            diastolic: isNum(v.diastolic) ? v.diastolic : undefined,
            pulse_rate: isNum(v.pulse_rate) ? v.pulse_rate : undefined,
            recorded_at: values.recorded_at || undefined,
          } as VitalFormEntry;
        })
        .filter((e): e is VitalFormEntry => e !== null);

      await onSubmit(entries);
    },
  });

  return (
    <Box component="form" onSubmit={formik.handleSubmit}>
      {showRecordedAt && (
        <TextInput
          type="datetime-local"
          label="Recorded at"
          mb="md"
          value={formik.values.recorded_at}
          onChange={(e) =>
            formik.setFieldValue("recorded_at", e.currentTarget.value)
          }
        />
      )}

      <SimpleGrid cols={cols} spacing="md" verticalSpacing="md">
        {vitalTypes.map((type) => {
          const touched = (formik.touched.vitals as Record<string, unknown>)?.[
            type
          ];
          const fieldErrors = (
            formik.errors.vitals as Record<string, Record<string, string>>
          )?.[type];
          const error =
            touched && fieldErrors
              ? fieldErrors.value ||
                fieldErrors.diastolic ||
                fieldErrors.pulse_rate
              : undefined;

          return (
            <VitalField
              key={type}
              vitalType={type}
              value={formik.values.vitals[type] ?? {}}
              error={error}
              onChange={(next) => {
                formik.setFieldTouched(`vitals.${type}`, true, false);
                formik.setFieldValue(`vitals.${type}`, next);
              }}
            />
          );
        })}
      </SimpleGrid>

      <Group position="right" mt="lg">
        {onCancel && (
          <Button variant="default" onClick={onCancel} type="button">
            {cancelLabel}
          </Button>
        )}
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </Group>
    </Box>
  );
};

export default CreateVitalForm;
