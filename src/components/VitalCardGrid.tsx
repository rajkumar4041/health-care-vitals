import { SimpleGrid } from "@mantine/core";
import type { ReactNode } from "react";
import { resolveVitalIcon } from "../constants";
import type { VitalCardData, VitalToTrackEnum } from "../types";
import { VitalCard } from "./VitalCard";

export interface VitalGridItem {
  vitalType: VitalToTrackEnum;
  vitalData: VitalCardData;
  /** Per-item icon override; falls back to the grid's `iconBaseUrl` resolution. */
  iconSrc?: string;
}

export interface VitalCardGridProps {
  /** The vitals to render as cards. */
  items: VitalGridItem[];
  /** Currently selected vital — that card renders in its active state. */
  activeVitalType?: VitalToTrackEnum;
  /** Columns in the grid (default 3). */
  cols?: number;
  /** Prefix applied to every card's icon path (CDN / sub-path hosting). */
  iconBaseUrl?: string;
  /** CSS class forwarded to each card (e.g. analytics masking). */
  maskClassName?: string;
  onCardClick?: (vitalType: VitalToTrackEnum) => void;
  onRemove?: (vitalType: VitalToTrackEnum) => void;
  /** Render something custom in place of the default grid, per item. */
  renderItem?: (item: VitalGridItem, card: ReactNode) => ReactNode;
}

/**
 * A thin, composable section that lays VitalCards out in a grid. It owns no
 * data and no network calls — it maps the `items` you pass into <VitalCard />s
 * and forwards selection/removal events back up. Use `renderItem` to wrap each
 * card (drag handles, links, menus) without forking the component.
 */
export const VitalCardGrid = ({
  items,
  activeVitalType,
  cols = 3,
  iconBaseUrl,
  maskClassName,
  onCardClick,
  onRemove,
  renderItem,
}: VitalCardGridProps) => {
  return (
    <SimpleGrid cols={cols} spacing="xs">
      {items.map((item) => {
        const card = (
          <VitalCard
            key={item.vitalType}
            vitalType={item.vitalType}
            vitalData={item.vitalData}
            isActive={activeVitalType === item.vitalType}
            iconSrc={item.iconSrc ?? resolveVitalIcon(item.vitalType, iconBaseUrl)}
            maskClassName={maskClassName}
            length={items.length}
            onClick={() => onCardClick?.(item.vitalType)}
            onRemoveClick={onRemove ? () => onRemove(item.vitalType) : undefined}
          />
        );
        return renderItem ? (
          <div key={item.vitalType}>{renderItem(item, card)}</div>
        ) : (
          card
        );
      })}
    </SimpleGrid>
  );
};

export default VitalCardGrid;
