import { createContext, useContext } from "react";

export const LiveContext = createContext(null);

// pressure holds a value only while that gauge is ONLINE; pressureStatus is ONLINE, OFFLINE or WAITING (nothing yet).
// { connected, lastUpdate, pressure: {device: Pa}, pressureStatus: {device: status}, tanks: {device: {pv, sv, output, status}}, alerts: [] }
export const useLive = () => useContext(LiveContext);
