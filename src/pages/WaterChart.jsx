import LiveChart from "../components/LiveChart";
import { TANKS } from "../config/devices";
import { useLive } from "../live/liveContext";

// An offline tank keeps sending its last known level; do not plot that as a live reading.
const readLevel = data => (data.status && data.status !== "ONLINE" ? null : Number(data.level) || 0);

export default function WaterChart() {
  const { tanks } = useLive();
  const levels = Object.fromEntries(TANKS.map(t => [t.device, tanks[t.device]?.status === "ONLINE" ? tanks[t.device].pv : null]));
  return (
    <LiveChart
      event="water_tank_update"
      series={TANKS}
      readValue={readLevel}
      values={levels}
      unit="cm"
      axisTitle="Water level (cm)"
      fileName="water-live.png"
    />
  );
}
