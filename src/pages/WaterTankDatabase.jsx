import { LuTable2 } from "react-icons/lu";
import RecordsPage from "../components/RecordsPage";

const CONFIG = {
  title: "Water Records",
  subtitle: "Tank level readings from the FY600 controllers",
  endpoint: "/water-tank/database/filter",
  unit: "cm",
  valueLabel: "Level",
  fileName: "water_records",
  digits: 1,
  icon: LuTable2,
  allowHideZeros: true,
};

export default function WaterTankDatabase() {
  return <RecordsPage config={CONFIG} />;
}
