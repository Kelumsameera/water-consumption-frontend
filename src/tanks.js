// The FY600 tanks the backend reports (device id -> how it is shown).
// The backend sends one "water_tank_update" event per tank, with a "device" field.
export const TANKS = [
  { device: "main_tank", label: "Main Tank", maxHeightCm: 250, color: "#2563eb" },
  { device: "pump_house_tank", label: "Pump Room Tank", maxHeightCm: 250, color: "#0891b2" },
];

export const emptyTank = { pv: 0, sv: 0, output: 0, status: "OFFLINE" };

// Merge one socket event into a { device: values } map.
export function applyTankUpdate(prev, data) {
  const device = data?.device || TANKS[0].device;
  return {
    ...prev,
    [device]: {
      pv: Number(data?.level) || 0,
      sv: Number(data?.setpoint) || 0,
      output: Number(data?.output) || 0,
      status: data?.status || "ONLINE",
    },
  };
}
