import { Flex, Image, Text, Title } from "@mantine/core";
import { IconX } from "@tabler/icons-react";
import { UNIT_MAPPING, VITALS_STYLE } from "../constants";
import type { VitalCardData, VitalToTrackEnum } from "../types";
import {
  convertLiterToMilliliter,
  convertTemperatureToFarenheit,
  formatVital,
} from "../utils";

export interface VitalCardProps {
  /** Which vital this card renders (drives icon, label and colors). */
  vitalType: VitalToTrackEnum;
  /** The latest reading to display. */
  vitalData: VitalCardData;
  /** Highlight the card with a colored border. */
  isActive?: boolean;
  /** Fired when the card body is clicked. */
  onClick?: () => void;
  /** Fired with the vital type when the remove (x) affordance is clicked. */
  onRemoveClick?: (vitalType: VitalToTrackEnum) => void;
  /** Number of cards in the set — the remove affordance only shows when > 1. */
  length?: number;
  /** Override the icon source (defaults to VITALS_STYLE[vitalType].iconSrc). */
  iconSrc?: string;
  /** Opt-in CSS class applied to value nodes (e.g. an analytics-masking class). */
  maskClassName?: string;
}

/**
 * A single, self-contained vital tile. Fully presentational: give it a
 * `vitalType` and the latest `vitalData` and it renders. It never fetches —
 * the caller owns data loading and the click handlers.
 */
export const VitalCard = ({
  vitalType,
  vitalData,
  isActive = false,
  onClick,
  onRemoveClick,
  length,
  iconSrc,
  maskClassName = "",
}: VitalCardProps) => {
  const style = VITALS_STYLE[vitalType];

  const renderValue = () => {
    switch (vitalType) {
      case "body_temperature":
        return convertTemperatureToFarenheit(vitalData?.value);
      case "respiratory_volume":
        return convertLiterToMilliliter(vitalData?.value);
      case "blood_pressure":
        return vitalData.value === "0" ? "-" : vitalData.value;
      default:
        return isNaN(Number(vitalData.value)) || vitalData.value === "0"
          ? "-"
          : vitalData?.value;
    }
  };

  const canRemove =
    !!onRemoveClick &&
    !!length &&
    length > 1 &&
    vitalData?.id === null &&
    vitalType !== "blood_glucose";

  return (
    <Flex
      p={5}
      bg={style?.boxColor}
      gap="xs"
      miw={250}
      h={90}
      sx={{
        border: isActive
          ? `solid 2px ${style?.iconColor}`
          : `solid 2px transparent`,
        borderRadius: 5,
        cursor: "pointer",
      }}
      onClick={onClick}
    >
      <Flex>
        <Image src={iconSrc ?? style?.iconSrc} width={30} />
      </Flex>
      <Flex direction="column" sx={{ flex: 1 }}>
        <Flex justify="space-between">
          <Flex direction="column">
            <Title order={6}>{style?.label}</Title>
            <Text size="xs">
              {vitalData.unit &&
                (UNIT_MAPPING[vitalType] ?? `(${vitalData?.unit})`)}
            </Text>
          </Flex>
          <Flex direction="column">
            {canRemove && (
              <Flex
                align="center"
                justify="right"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveClick?.(vitalType);
                }}
              >
                <IconX size={16} />
              </Flex>
            )}
            <Title order={3} color={style?.iconColor} className={maskClassName}>
              {renderValue()}
            </Title>
          </Flex>
        </Flex>
        <Text
          sx={{
            alignSelf: "end",
            display: "flex",
            width: "100%",
            justifyContent: "space-between",
          }}
          size={10}
        >
          <Text>
            {vitalData?.pulse_rate && (
              <Title size={12}>
                (Pulse{" "}
                <span className={maskClassName}>
                  {formatVital(vitalData.pulse_rate, "pulse_rate")}
                </span>
                /min)
              </Title>
            )}
          </Text>
          {vitalData.recorded_at}
        </Text>
      </Flex>
    </Flex>
  );
};

export default VitalCard;
