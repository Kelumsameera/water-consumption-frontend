import { createContext, useContext } from "react";

export const LiveContext = createContext(null);

// { connected, lastUpdate, pressure: {device: Pa}, tanks: {device: {pv, sv, output, status}}, alerts: [] }
export const useLive = () => useContext(LiveContext);
