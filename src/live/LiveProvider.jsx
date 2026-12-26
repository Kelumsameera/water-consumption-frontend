import { useEffect, useMemo, useRef, useState } from "react";
import { socket } from "./socket";
import { LiveContext } from "./liveContext";
import { ALERTS, PRESSURES, TANKS, emptyTank } from "../config/devices";

// No reading from a gauge for this long means its last value is not live any more,
// even if the server did not report the gauge OFFLINE.
const STALE_AFTER_MS = 15000;
// An unreachable tank is retried for longer before the server reports it.
const TANK_STALE_AFTER_MS = 30000;

export default function LiveProvider({ children }) {
  const [connected, setConnected] = useState(socket.connected);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [readings, setReadings] = useState({});         // device -> last Pa
  const [reported, setReported] = useState({});         // device -> status from the server
  const [stale, setStale] = useState({});               // device -> true when silent too long
  const lastSeen = useRef({});
  const [tankReadings, setTankReadings] = useState({});

  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onPressure = data => {
      if (!data?.device) return;
      lastSeen.current[data.device] = Date.now();
      setReadings(prev => ({ ...prev, [data.device]: Number(data.value) || 0 }));
      setLastUpdate(new Date());
    };

    const onPressureStatus = data => {
      if (data?.device) setReported(prev => ({ ...prev, [data.device]: data.status }));
    };

    const onTank = data => {
      const device = data?.device || TANKS[0].device;
      lastSeen.current[device] = Date.now();
      setTankReadings(prev => ({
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
    socket.on("pressure_status", onPressureStatus);
    socket.on("water_tank_update", onTank);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("modbus_update", onPressure);
      socket.off("pressure_status", onPressureStatus);
      socket.off("water_tank_update", onTank);
    };
  }, []);

  useEffect(() => {
    const opened = Date.now();
    const id = setInterval(() => {
      const next = {};
      const check = (list, limit) => {
        for (const { device } of list) next[device] = Date.now() - (lastSeen.current[device] ?? opened) > limit;
      };
      check(PRESSURES, STALE_AFTER_MS);
      check(TANKS, TANK_STALE_AFTER_MS);
      setStale(prev => (Object.keys(next).every(d => prev[d] === next[d]) ? prev : next));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const pressureStatus = useMemo(
    () =>
      Object.fromEntries(
        PRESSURES.map(({ device }) => {
          if (reported[device] === "OFFLINE" || stale[device]) return [device, "OFFLINE"];
          if (readings[device] == null) return [device, "WAITING"];
          return [device, connected ? "ONLINE" : "OFFLINE"];
        })
      ),
    [reported, stale, readings, connected]
  );

  const pressure = useMemo(
    () => Object.fromEntries(Object.entries(readings).filter(([device]) => pressureStatus[device] === "ONLINE")),
    [readings, pressureStatus]
  );

  // A tank that is not reporting now is OFFLINE, whatever its last message said.
  const tanks = useMemo(() => {
    const out = {};
    for (const { device } of TANKS) {
      const v = tankReadings[device];
      if (v) out[device] = connected && !stale[device] ? v : { ...v, status: "OFFLINE" };
      else if (stale[device]) out[device] = emptyTank;
    }
    return out;
  }, [tankReadings, stale, connected]);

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
      if (pressureStatus[p.device] === "OFFLINE") {
        list.push({ id: `${p.device}-off`, level: "error", text: `${p.label} pressure sensor is OFFLINE` });
        continue;
      }
      const v = pressure[p.device];
      if (v == null) continue;
      if (v < ALERTS.pressureMinPa) {
        list.push({ id: `${p.device}-low`, level: "warn", text: `${p.label} pressure is low (${v.toFixed(1)} Pa)` });
      } else if (v > ALERTS.pressureMaxPa) {
        list.push({ id: `${p.device}-high`, level: "warn", text: `${p.label} pressure is high (${v.toFixed(1)} Pa)` });
      }
    }
    return list;
  }, [connected, tanks, pressure, pressureStatus]);

  const value = useMemo(
    () => ({ connected, lastUpdate, pressure, pressureStatus, tanks, alerts }),
    [connected, lastUpdate, pressure, pressureStatus, tanks, alerts]
  );

  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}
