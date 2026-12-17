import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Socios from "./pages/socios";
import Pagos from "./pages/Pagos";
import Adeudos from "./pages/Adeudos";
import EstadoCuenta from "./pages/EstadoCuenta";
import Incidencias from "./pages/Incidencias";
import CuotasMensuales from "./pages/CuotasMensuales";
import MiCuenta from "./pages/MiCuenta";
import SubirComprobante from "./pages/SubirComprobante";
import Comprobantes from "./pages/Comprobantes";
import DistribucionGastos from "./pages/DistribucionGastos";
import InformeMensual from "./pages/InformeMensual";

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/socios"
          element={<Socios />}
        />

        <Route
          path="/distribucion-gastos"
          element={
            <DistribucionGastos />
          }
        />


        <Route
          path="/residentes"
          element={<Socios />}
        />

        <Route
          path="/pagos"
          element={<Pagos />}
        />

        <Route
          path="/adeudos"
          element={<Adeudos />}
        />

        <Route
          path="/estado-cuenta"
          element={<EstadoCuenta />}
        />

        <Route
          path="/incidencias"
          element={<Incidencias />}
        />

        <Route
          path="/cuotas"
          element={<CuotasMensuales />}
        />

        <Route
          path="/mi-cuenta"
          element={<MiCuenta />}
        />

        <Route
          path="/subir-comprobante"
          element={
            <SubirComprobante />
          }
        />

        <Route
          path="/comprobantes"
          element={<Comprobantes />}
        />

        <Route
          path="/distribucion-gastos"
          element={
            <DistribucionGastos />
          }
        />

        <Route
          path="/informe-mensual"
          element={<InformeMensual />}
        />

      </Routes>

    </BrowserRouter>

  );

}

export default App;