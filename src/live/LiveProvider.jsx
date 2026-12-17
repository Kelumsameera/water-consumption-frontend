import { useEffect, useMemo, useState } from "react";
import { socket } from "./socket";
import { LiveContext } from "./liveContext";
import { ALERTS, PRESSURES, TANKS } from "../config/devices";

export default function LiveProvider({ children }) {
  const [connected, setConnected] = useState(socket.connected);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [pressure, setPressure] = useState({});
  const [tanks, setTanks] = useState({});

  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onPressure = data => {
      if (!data?.device) return;
      setPressure(prev => ({ ...prev, [data.device]: Number(data.value) || 0 }));
      setLastUpdate(new Date());
    };

    const onTank = data => {
      const device = data?.device || TANKS[0].device;
      setTanks(prev => ({
        ...prev,
        [device]: {
          pv: Number(data?.level) || 0,
          sv: Number(data?.setpoint) || 0,
          output: Number(data?.output) || 0,
          status: data?.status || "ONLINE",
        },
      }));
      setLastUpdate(new Date());
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("modbus_update", onPressure);
    socket.on("water_tank_update", onTank);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("modbus_update", onPressure);
      socket.off("water_tank_update", onTank);
    };
  }, []);

  const alerts = useMemo(() => {
    const list = [];
    if (!connected) {
      list.push({ id: "conn", level: "error", text: "No live connection to the server" });
      return list;
    }
    for (const t of TANKS) {
      const v = tanks[t.device];
      if (!v) continue;
      if (v.status !== "ONLINE") {
        list.push({ id: `${t.device}-off`, level: "error", text: `${t.label} sensor is ${v.status}` });
      } else if ((v.pv / t.maxHeightCm) * 100 < ALERTS.tankLowPercent) {
        list.push({ id: `${t.device}-low`, level: "warn", text: `${t.label} is low (${v.pv.toFixed(1)} cm)` });
      }
    }
    for (const p of PRESSURES) {
      const v = pressure[p.device];
      if (v == null) continue;
      if (v < ALERTS.pressureMinPa) {
        list.push({ id: `${p.device}-low`, level: "warn", text: `${p.label} pressure is low (${v.toFixed(1)} Pa)` });
      } else if (v > ALERTS.pressureMaxPa) {
        list.push({ id: `${p.device}-high`, level: "warn", text: `${p.label} pressure is high (${v.toFixed(1)} Pa)` });
      }
    }
    return list;
  }, [connected, tanks, pressure]);

  const value = useMemo(
    () => ({ connected, lastUpdate, pressure, tanks, alerts }),
    [connected, lastUpdate, pressure, tanks, alerts]
  );

  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}
