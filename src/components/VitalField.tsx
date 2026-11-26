import { Flex, NumberInput, Select, Text, Title } from "@mantine/core";
import { VITAL_UNIT_OPTIONS, VITALS_STYLE } from "../constants";
import type { VitalFieldValue, VitalToTrackEnum } from "../types";

export interface VitalFieldProps {
  /** Which vital this field edits. */
  vitalType: VitalToTrackEnum;
  /** Current value (fully controlled by the parent). */
  value: VitalFieldValue;
  /** Fired with the next value whenever any sub-input changes. */
  onChange: (value: VitalFieldValue) => void;
  /** Override the label (defaults to VITALS_STYLE[vitalType].label). */
  label?: string;
  /** Override the selectable units (defaults to VITAL_UNIT_OPTIONS[vitalType]). */
  units?: { value: string; label: string }[];
  /** Validation / error message to show under the field. */
  error?: string;
  disabled?: boolean;
  /** Hide the label row (useful when composing inside your own layout). */
  hideLabel?: boolean;
}

const toStr = (v: number | string | undefined) =>
  v === "" || v === undefined ? undefined : String(v);

/**
 * A pure, controlled input for a single vital. It holds no state of its own —
 * `value` in, `onChange` out. Blood pressure renders systolic/diastolic/pulse;
 * every other vital renders a single number input with an optional unit select.
 */
export const VitalField = ({
  vitalType,
  value,
  onChange,
  label,
  units,
  error,
  disabled,
  hideLabel,
}: VitalFieldProps) => {
  const style = VITALS_STYLE[vitalType];
  const unitOptions = units ?? VITAL_UNIT_OPTIONS[vitalType];
  const isBloodPressure = vitalType.includes("blood_pressure");

  const set = (patch: Partial<VitalFieldValue>) =>
    onChange({ ...value, ...patch });

  return (
    <Flex direction="column" gap={4}>
      {!hideLabel && (
        <Title order={6} color={style?.iconColor}>
          {label ?? style?.label ?? vitalType}
        </Title>
      )}

      <Flex gap="xs" align="flex-end" wrap="wrap">
        {isBloodPressure ? (
          <>
            <NumberInput
              label="Systolic"
              placeholder="Systolic"
              disabled={disabled}
              hideControls
              min={style?.rangeMin}
              max={style?.rangeMax}
              value={value.value === undefined ? "" : Number(value.value)}
              onChange={(v) => set({ value: toStr(v) })}
            />
            <NumberInput
              label="Diastolic"
              placeholder="Diastolic"
              disabled={disabled}
              hideControls
              value={
                value.diastolic === undefined ? "" : Number(value.diastolic)
              }
              onChange={(v) => set({ diastolic: toStr(v) })}
            />
            <NumberInput
              label="Pulse"
              placeholder="Pulse"
              disabled={disabled}
              hideControls
              value={
                value.pulse_rate === undefined ? "" : Number(value.pulse_rate)
              }
              onChange={(v) => set({ pulse_rate: toStr(v) })}
            />
          </>
        ) : (
          <NumberInput
            label={hideLabel ? undefined : "Value"}
            placeholder="Value"
            disabled={disabled}
            hideControls
            precision={undefined}
            min={style?.rangeMin}
            max={style?.rangeMax}
            value={value.value === undefined ? "" : Number(value.value)}
            onChange={(v) => set({ value: toStr(v) })}
            sx={{ flex: 1, minWidth: 120 }}
          />
        )}

        {unitOptions && unitOptions.length > 0 && (
          <Select
            label="Unit"
            w={110}
            disabled={disabled}
            data={unitOptions}
            value={value.unit ?? unitOptions[0]?.value}
            onChange={(v) => set({ unit: v ?? undefined })}
          />
        )}
      </Flex>

      {error && (
        <Text size="xs" color="red">
          {error}
        </Text>
      )}
    </Flex>
  );
};

export default VitalField;
