import {
  LuLayoutDashboard, LuDroplets, LuGauge, LuActivity, LuChartLine, LuDatabase, LuTable2, LuHouse, LuWaves, LuBellRing, LuFileText, LuSnowflake,
} from "react-icons/lu";

export const NAV = [
  {
    section: "Overview",
    items: [{ to: "/dashboard", label: "Dashboard", icon: LuLayoutDashboard, subtitle: "Live overview of tanks and clean room pressure" }],
  },
  {
    section: "Live monitoring",
    items: [
      { to: "/water", label: "Water Tanks", icon: LuDroplets, subtitle: "Tank levels and water usage" },
      { to: "/pressure", label: "Pressure", icon: LuGauge, subtitle: "Clean room differential pressure" },
      { to: "/chart", label: "Pressure Live Chart", icon: LuActivity, subtitle: "Real-time pressure stream" },
      { to: "/waterchart", label: "Water Live Chart", icon: LuWaves, subtitle: "Real-time tank level stream" },
    ],
  },
  {
    section: "Reports",
    items: [
      { to: "/history", label: "History Chart", icon: LuChartLine, subtitle: "Pressure and tank level over a chosen period" },
      { to: "/database", label: "Pressure Records", icon: LuDatabase, subtitle: "Search, summarise and export pressure readings" },
      { to: "/waterdb", label: "Water Records", icon: LuTable2, subtitle: "Search, summarise and export tank level readings" },
      { to: "/alerts", label: "Alert History", icon: LuBellRing, subtitle: "When readings were outside their limits" },
      { to: "/reports", label: "Reports & Backup", icon: LuFileText, subtitle: "Daily and monthly PDF reports, database backups" },
    ],
  },
  {
    section: "",
    items: [{ to: "/", label: "Home", icon: LuHouse }],
  },
  {
    section: "Demo",
    items: [{ to: "/chiller", label: "Chill Water (Demo)", icon: LuSnowflake, subtitle: "Machine Chiller and raw water pump, sample values" }],
  },
];

export const findNav = path => NAV.flatMap(s => s.items).find(i => i.to === path);
