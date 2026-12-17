// Devices the backend reports, and how the UI shows them.
// To add a tank or a pressure sensor, add one line here.

export const TANKS = [
  { device: "main_tank", label: "Main Tank", maxHeightCm: 250, color: "#2563eb" },
  { device: "pump_house_tank", label: "Pump Room Tank", maxHeightCm: 250, color: "#0891b2" },
];

export const PRESSURES = [
  { device: "production_clean_room", label: "Production Clean Room", short: "Production", color: "#7c3aed" },
  { device: "assembly_clean_room", label: "Assembly Clean Room", short: "Assembly", color: "#16a34a" },
];

// Alert thresholds shown in the top bar.
export const ALERTS = {
  tankLowPercent: 20,      // tank level below this % of its height
  pressureMinPa: 5,        // below this is the red zone of the gauge
  pressureMaxPa: 35,       // above this is the red zone of the gauge
};

// Older rows may still use "fy600" for the pump house tank.
const LEGACY_LABELS = { fy600: "Pump Room Tank" };

export function deviceLabel(device) {
  return (
    TANKS.find(t => t.device === device)?.label ||
    PRESSURES.find(p => p.device === device)?.label ||
    LEGACY_LABELS[device] ||
    device ||
    "-"
  );
}

export function deviceColor(device, i = 0) {
  const fallback = ["#2563eb", "#16a34a", "#dc2626", "#ca8a04", "#0891b2"];
  return (
    TANKS.find(t => t.device === device)?.color ||
    PRESSURES.find(p => p.device === device)?.color ||
    fallback[i % fallback.length]
  );
}

export const emptyTank = { pv: 0, sv: 0, output: 0, status: "OFFLINE" };
