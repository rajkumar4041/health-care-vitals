import { Box, Flex, LoadingOverlay, Text } from "@mantine/core";
import { IconCircle, IconCircleFilled, IconMinus } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { VITALS_STYLE } from "../constants";
import type {
  ReadingColor,
  VitalChartData,
  VitalRange,
  VitalRecord,
  VitalToTrackEnum,
} from "../types";

interface CustomizedLabelProps {
  x?: number;
  y?: number;
  stroke?: string;
  value?: string | number;
  index?: number;
  valueOption?: string;
}

/** One rendered series on the chart (e.g. systolic, diastolic, or a single value). */
export interface VitalChartSeries {
  key: string;
  vitalType: string;
  label: string;
  unit: string;
  lineColor: string;
  minNormal: number;
  maxNormal: number;
  normalRangeBg: string;
  getReadingColor?: (val: number, vitalType: string) => ReadingColor;
}

export interface VitalChartProps {
  /** Which vital is plotted (drives blood-pressure dual-series behavior and labels). */
  vitalType: VitalToTrackEnum;
  /** The chart data — fetched and shaped by the caller, never by this component. */
  data?: VitalChartData;
  /** Series to draw. One entry for most vitals, two for blood pressure. */
  series?: VitalChartSeries[];
  /** Y-axis unit label. */
  unit: string;
  /** Show the loading overlay. */
  isLoading?: boolean;
  /** Fixed chart height in px (defaults to 380). */
  height?: number;
}

function getDotColor(value: number, ranges: VitalRange) {
  if (value < ranges.min || value > ranges.max) return "red";
  if (value < ranges.min_normal || value > ranges.max_normal) return "orange";
  return "green";
}

/**
 * A presentational vital trend chart. Pass pre-fetched `data` and the `series`
 * to plot; the component shades the normal range, colors each dot by severity
 * and annotates the latest reading. No data fetching happens inside.
 */
export const VitalChart = ({
  vitalType,
  data,
  series,
  unit,
  isLoading = false,
  height = 380,
}: VitalChartProps) => {
  const isBloodPressure = vitalType.includes("blood_pressure");

  const renderDot = (props: {
    cx: number;
    cy: number;
    stroke: string;
    value: number;
  }) => {
    const { cx, cy, stroke } = props;
    const dotColor = stroke === "green" ? "green" : "white";
    return (
      <circle
        cx={cx}
        cy={cy}
        r={4}
        stroke={stroke}
        strokeWidth={1}
        fill={dotColor}
      />
    );
  };

  const CustomizedLabel = ({
    x,
    y,
    stroke,
    index,
    valueOption,
  }: CustomizedLabelProps) => {
    const [isSystolicValueInRange, setIsSystolicValueInRange] = useState(false);
    const [isDiastolicValueInRange, setIsDiastolicValueInRange] =
      useState(false);
    const [isIncreaseSystolic, setIsIncreaseSystolic] = useState(false);
    const [isIncreaseDiastolic, setIsIncreaseDiastolic] = useState(false);
    const [isValueInRange, setIsValueInRange] = useState(false);
    const [isIncreaseValue, setIsIncreaseValue] = useState(false);

    const isLastRecord = !!data && index === data.records.length - 1;

    useEffect(() => {
      if (!isLastRecord) return;
      const [secondLastRecord, lastRecord]: VitalRecord[] = (
        data?.records ?? []
      ).slice(-2) as VitalRecord[];

      if (valueOption?.includes("blood_pressure")) {
        const lastSystolicValue = lastRecord?.value ?? 0;
        const secondLastSystolicValue = secondLastRecord?.value ?? 0;
        const lastDiastolicValue = lastRecord?.diastolic ?? 0;
        const secondLastDiastolicValue = secondLastRecord?.diastolic ?? 0;
        setIsIncreaseSystolic(lastSystolicValue > secondLastSystolicValue);
        setIsIncreaseDiastolic(lastDiastolicValue > secondLastDiastolicValue);
        setIsSystolicValueInRange(
          lastSystolicValue >= (series?.[0].minNormal ?? 0) &&
            lastSystolicValue <= (series?.[0].maxNormal ?? 0)
        );
        setIsDiastolicValueInRange(
          lastDiastolicValue >= (series?.[1]?.minNormal ?? 0) &&
            lastDiastolicValue <= (series?.[1]?.maxNormal ?? 0)
        );
      } else {
        const lastValue = lastRecord?.value ?? 0;
        const secondLastValue = secondLastRecord?.value ?? 0;
        setIsIncreaseValue(lastValue > secondLastValue);
        setIsValueInRange(
          lastValue >= (series?.[0]?.minNormal ?? 0) &&
            lastValue <= (series?.[0]?.maxNormal ?? 0)
        );
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!isLastRecord) return null;

    return (
      <text
        x={x}
        y={y !== undefined ? y - 20 : 0}
        dy={-4}
        fill={stroke}
        fontSize={10}
        textAnchor="middle"
      >
        <tspan x={(x ?? 0) - 50} dy={16} fill="gray" fontSize={12}>
          {valueOption === "blood_pressure_diastolic"
            ? "Diastolic"
            : valueOption === "blood_pressure"
              ? "Systolic"
              : ""}
        </tspan>
        <tspan x={(x ?? 0) - 50} dy={16} fill="gray" fontSize={12}>
          <tspan>
            {valueOption === "blood_pressure_diastolic"
              ? parseInt(String(data?.average_diastolic ?? 0))
              : parseInt(String(data?.average_value ?? 0))}
          </tspan>
          {" avg"}
          <tspan
            style={{
              fill:
                valueOption === "blood_pressure"
                  ? isSystolicValueInRange
                    ? "green"
                    : "red"
                  : valueOption === "blood_pressure_diastolic"
                    ? isDiastolicValueInRange
                      ? "green"
                      : "red"
                    : isValueInRange
                      ? "green"
                      : "red",
            }}
          >
            {valueOption === "blood_pressure"
              ? isIncreaseSystolic
                ? "▲"
                : "▼"
              : valueOption === "blood_pressure_diastolic"
                ? isIncreaseDiastolic
                  ? "▲"
                  : "▼"
                : isIncreaseValue
                  ? "▲"
                  : "▼"}
          </tspan>
        </tspan>
      </text>
    );
  };

  function transformDataByDate(vitalRecords: VitalRecord[] | undefined) {
    return (
      vitalRecords?.map((it) => ({
        ...it,
        recorded_at: new Date(it.recorded_at).getDate(),
        value: it.value,
      })) ?? null
    );
  }

  return (
    <Box h={height}>
      <LoadingOverlay visible={isLoading} />
      <ResponsiveContainer width="100%" height="92%">
        <LineChart
          data={
            transformDataByDate(
              data?.records?.map((d) => ({
                ...d,
                systolic: isBloodPressure ? d.value : undefined,
              }))
            ) ?? data?.records
          }
          margin={{ top: 20, right: 10, left: 5, bottom: 40 }}
        >
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="recorded_at" />
          <YAxis
            dataKey={isBloodPressure ? "systolic" : "value"}
            label={{ value: unit, angle: -90, position: "insideLeft" }}
            interval="preserveEnd"
            tickCount={12}
          />
          <Tooltip itemStyle={{ textTransform: "capitalize" }} />
          {series?.map((valueOption, index) => (
            // eslint-disable-next-line react/jsx-key
            <>
              {index === 0 && (
                <ReferenceArea
                  y1={data?.vital_ranges?.min_normal}
                  y2={data?.vital_ranges?.max_normal}
                  fill={valueOption.normalRangeBg}
                  fillOpacity={0.8}
                />
              )}
              {index === 1 && (
                <ReferenceArea
                  y1={data?.vital_ranges?.diastolic?.min_normal}
                  y2={data?.vital_ranges?.diastolic?.max_normal}
                  fill="#DC40FC38"
                  fillOpacity={0.8}
                />
              )}
              <Line
                type="linear"
                dataKey={valueOption.key}
                stroke={valueOption.lineColor}
                strokeWidth={1}
                isAnimationActive={false}
                dot={(props: { value: number }) =>
                  renderDot({
                    ...props,
                    stroke: getDotColor(
                      props.value,
                      (index === 0
                        ? data?.vital_ranges
                        : data?.vital_ranges.diastolic) ?? {
                        min: 0,
                        max: 300,
                        min_normal: 100,
                        max_normal: 200,
                      }
                    ),
                  } as never)
                }
                label={(props: { x: number; y: number; index: number }) => (
                  <CustomizedLabel
                    x={props.x}
                    y={props.y}
                    stroke={valueOption.lineColor}
                    index={props.index}
                    valueOption={valueOption.vitalType}
                  />
                )}
              />
            </>
          ))}
        </LineChart>
      </ResponsiveContainer>
      <Flex w="100%" justify="center" gap={10} align="center">
        {isBloodPressure ? (
          <>
            <IconMinus size={30} color="#0277C5" />
            <Text>Systolic</Text>
            <IconMinus size={30} color="#EF9EFF" />
            <Text>Diastolic</Text>
          </>
        ) : (
          <>
            <IconMinus size={30} color="#0277C5" />
            <Text>{VITALS_STYLE?.[vitalType]?.label}</Text>
          </>
        )}
        <IconCircleFilled size={12} style={{ color: "green", marginLeft: 20 }} />
        <Text>Normal Reading</Text>
        <IconCircle size={12} color="orange" />
        <Text>Abnormal Reading</Text>
        <IconCircle size={12} color="red" />
        <Text>Critical Reading</Text>
      </Flex>
    </Box>
  );
};

export default VitalChart;
