import {
  LuLayoutDashboard, LuDroplets, LuGauge, LuActivity, LuChartLine, LuDatabase, LuTable2, LuHouse,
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
      { to: "/chart", label: "Live Chart", icon: LuActivity, subtitle: "Real-time pressure stream" },
    ],
  },
  {
    section: "Reports",
    items: [
      { to: "/history", label: "History Chart", icon: LuChartLine, subtitle: "Pressure and tank level over a chosen period" },
      { to: "/database", label: "Pressure Records", icon: LuDatabase, subtitle: "Search, summarise and export pressure readings" },
      { to: "/waterdb", label: "Water Records", icon: LuTable2, subtitle: "Search, summarise and export tank level readings" },
    ],
  },
  {
    section: "",
    items: [{ to: "/", label: "Home", icon: LuHouse }],
  },
];

export const findNav = path => NAV.flatMap(s => s.items).find(i => i.to === path);
