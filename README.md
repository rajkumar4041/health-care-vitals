# @health-care/vitals

Reusable, **presentational** React components for rendering patient vital signs, extracted from the eCareMD app.

These components are pure building blocks: **you fetch the data, they render it.** There are no API calls, no Redux, no React Context and no data-fetching hooks inside the package — so you can wrap, compose and re-skin them freely and wire your own data layer (REST, TanStack Query, GraphQL, mocks) around them.

## Install

```bash
npm install @health-care/vitals
```

### Peer dependencies

You provide these in your app (they are not bundled):

- `react` >= 18, `react-dom` >= 18
- `@mantine/core` 6.x (the UI primitives the components use)
- `@tabler/icons-react` >= 2
- `recharts` >= 2.10 (used by `VitalChart`)

Make sure your app is wrapped in a Mantine `MantineProvider`.

## What's included

| Export | Type | Purpose |
| --- | --- | --- |
| `VitalCard` | component | A single vital tile (icon, label, latest value, pulse, timestamp). |
| `VitalCardGrid` | component | A composable section that lays cards out in a grid; `renderItem` lets you wrap each card. |
| `VitalChart` | component | A trend line chart with shaded normal range and severity-colored dots. |
| `VitalField` | component | A **controlled** input for one vital (`value` + `onChange`); BP renders systolic/diastolic/pulse. |
| `CreateVitalForm` | component | A **full add-vitals form** across all vital types with units + Yup range validation; emits readings via `onSubmit`. |
| `VITALS_STYLE`, `UNIT_MAPPING`, `VitalsEnum` | config | Per-vital icon/label/color config and labels. |
| `resolveVitalIcon` | helper | Resolve an icon path against a CDN / sub-path base URL. |
| `getVitalReadingColor`, `formatVital`, `calculateBMI`, unit converters | utils | Pure helpers shared across the UI. |
| `VitalToTrackEnum` + types | types | Self-contained types; no dependency on any generated SDK. |

## Usage

### A single card

```tsx
import { VitalCard } from "@health-care/vitals";

<VitalCard
  vitalType="blood_pressure"
  vitalData={{
    id: 1,
    value: "120/80",
    unit: "mmHg",
    recorded_at: "2026-11-26 09:12",
    status: "normal",
    change_per: 0,
  }}
  onClick={() => selectVital("blood_pressure")}
/>;
```

### A grid section (composable)

```tsx
import { VitalCardGrid } from "@health-care/vitals";

<VitalCardGrid
  cols={3}
  activeVitalType={active}
  items={vitals} // [{ vitalType, vitalData }]
  onCardClick={setActive}
  // wrap each card however you like without forking the component:
  renderItem={(item, card) => <DraggableHandle id={item.vitalType}>{card}</DraggableHandle>}
/>;
```

### A trend chart (you supply the data)

```tsx
import { VitalChart } from "@health-care/vitals";

// You own the fetch — e.g. a TanStack Query hook in YOUR app:
const { data, isLoading } = useMyVitalRecords(patientId, "blood_pressure");

<VitalChart
  vitalType="blood_pressure"
  unit="mmHg"
  isLoading={isLoading}
  data={data} // { records, vital_ranges, average_value, average_diastolic }
  series={[
    { key: "value", vitalType: "blood_pressure", label: "Systolic", unit: "mmHg", lineColor: "#0277C5", minNormal: 90, maxNormal: 120, normalRangeBg: "#DDEEFF" },
    { key: "diastolic", vitalType: "blood_pressure_diastolic", label: "Diastolic", unit: "mmHg", lineColor: "#EF9EFF", minNormal: 60, maxNormal: 80, normalRangeBg: "#DC40FC38" },
  ]}
/>;
```

### Entering vitals — controlled field (`VitalField`)

A pure controlled building block for a single vital. Holds no state; you own it.

```tsx
import { VitalField } from "@health-care/vitals";
import { useState } from "react";

const [bp, setBp] = useState({ value: "", diastolic: "", pulse_rate: "", unit: "mmHg" });

<VitalField vitalType="blood_pressure" value={bp} onChange={setBp} error={errors.bp} />;
```

### Entering vitals — full form (`CreateVitalForm`)

Renders inputs for every vital type (or the `vitalTypes` you pass), validates with Yup
against each vital's range, and hands you the non-empty readings. **No API call inside.**

```tsx
import { CreateVitalForm } from "@health-care/vitals";

<CreateVitalForm
  // vitalTypes={["blood_pressure", "weight", "o2_saturation"]} // optional subset
  showRecordedAt
  isSubmitting={mutation.isPending}
  onCancel={closeDrawer}
  onSubmit={async (entries) => {
    // entries: { type, value, unit?, diastolic?, pulse_rate?, recorded_at? }[]
    await mutation.mutateAsync(entries); // <-- your API, outside the package
  }}
/>;
```

`CreateVitalForm` composes `VitalField` internally, so the two share the same inputs and units.

## Icons

`VITALS_STYLE[vitalType].iconSrc` values are app-relative paths (e.g. `/assets/heartRate.svg`). Either:

- host those SVGs at the same path in your app, or
- pass an explicit `iconSrc` to `VitalCard`, or
- set `iconBaseUrl` on `VitalCardGrid` (runs each icon through `resolveVitalIcon`).

## Scope / not included

The large interactive tables from the source app (`VitalsTable`, `BloodPressureTable`, `OxygenSaturationTable`) are **intentionally excluded**. They are tightly coupled to the app's query hooks, review context, batch-review modals and task flows, so they are not presentational-only. If you need table views, compose them in your app on top of these primitives.

## Build

```bash
npm run build      # tsup -> dist (esm + cjs + d.ts)
npm run typecheck  # tsc --noEmit
```

## License

MIT © Rajkumar Rathod
