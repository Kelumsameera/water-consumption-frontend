// DEMO DATA: no sensor is connected to the chiller or the raw water pump yet.
// When they are, replace readChiller() with live readings of the same shape.

// Slow, smooth wobble between -1 and 1. It depends only on the time, so the live values
// and the trend chart always agree.
const wobble = (t, seconds, phase) =>
  0.6 * Math.sin((2 * Math.PI * t) / (seconds * 1000) + phase) +
  0.4 * Math.sin((2 * Math.PI * t) / (seconds * 370) + phase * 2.3);

// temp in °C, flow in m³/h, pressure in bar
export function readChiller(t) {
  const chilledFlow = 52 + 1.2 * wobble(t, 420, 0.4);
  const rawFlow = 63 + 1.5 * wobble(t, 510, 1.9);
  return {
    chilled: {
      inlet: { temp: 12.1 + 0.5 * wobble(t, 900, 0), flow: chilledFlow, pressure: 3.4 + 0.06 * wobble(t, 160, 1) },
      outlet: { temp: 7.0 + 0.25 * wobble(t, 700, 2), flow: chilledFlow - 0.2, pressure: 2.8 + 0.05 * wobble(t, 160, 1.2) },
    },
    // A pump raises the pressure and hardly changes the temperature.
    raw: {
      inlet: { temp: 28.4 + 0.4 * wobble(t, 1300, 3), flow: rawFlow, pressure: 0.4 + 0.03 * wobble(t, 190, 0.3) },
      outlet: { temp: 28.7 + 0.4 * wobble(t, 1300, 3), flow: rawFlow - 0.3, pressure: 3.1 + 0.06 * wobble(t, 190, 0.5) },
    },
  };
}
