import LiveChart from "../components/LiveChart";
import { PRESSURES } from "../config/devices";
import { useLive } from "../live/liveContext";

const readPressure = data => Number(data.value) || 0;

export default function PressureChart() {
  const { pressure } = useLive();
  return (
    <LiveChart
      event="modbus_update"
      series={PRESSURES}
      readValue={readPressure}
      values={pressure}
      unit="Pa"
      digits={2}
      axisTitle="Pressure (Pa)"
      fileName="pressure-live.png"
    />
  );
}
