import { LuDatabase } from "react-icons/lu";
import RecordsPage from "../components/RecordsPage";

const CONFIG = {
  title: "Pressure Records",
  subtitle: "Clean room differential pressure readings",
  endpoint: "/pressure/database/filter",
  unit: "Pa",
  valueLabel: "Pressure",
  fileName: "pressure_records",
  digits: 2,
  icon: LuDatabase,
};

export default function PressureDatabase() {
  return <RecordsPage config={CONFIG} />;
}
