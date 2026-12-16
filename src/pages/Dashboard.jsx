import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import Sidebar from "../components/Sidebar";

import {
  totalResidentes,
  totalPagos,
  totalAdeudos,
  totalIncidencias,
  montoTotalPagos,
  montoTotalAdeudos,
  obtenerPagosRecientes
} from "../firebase/firestore";

function Dashboard() {

  const usuario = JSON.parse(
    localStorage.getItem("usuario")
  );

  if (
    !usuario ||
    usuario.rol !== "administrador"
  ) {
    window.location.href = "/mi-cuenta";
    return null;
  }

  const [residentes, setResidentes] = useState(0);
  const [pagos, setPagos] = useState(0);
  const [adeudos, setAdeudos] = useState(0);
  const [incidencias, setIncidencias] = useState(0);

  const [totalCobrado, setTotalCobrado] = useState(0);
  const [totalAdeudado, setTotalAdeudado] = useState(0);

  const [pagosRecientes, setPagosRecientes] =
    useState([]);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {

    const totalRes =
      await totalResidentes();

    const totalPag =
      await totalPagos();

    const totalAde =
      await totalAdeudos();

    const totalInc =
      await totalIncidencias();

    const monto =
      await montoTotalPagos();

    const adeudado =
      await montoTotalAdeudos();

    const recientes =
      await obtenerPagosRecientes();

    setResidentes(totalRes);
    setPagos(totalPag);
    setAdeudos(totalAde);
    setIncidencias(totalInc);

    setTotalCobrado(monto);
    setTotalAdeudado(adeudado);

    setPagosRecientes(
      recientes.slice(-5).reverse()
    );

  };

  const generarReporteGeneral = () => {

    const doc = new jsPDF();

    const fecha =
      new Date().toLocaleDateString();

    doc.setFillColor(41, 128, 185);
    doc.rect(0, 0, 210, 30, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text("HABITAPAY", 20, 20);

    doc.setTextColor(0, 0, 0);

    doc.setFontSize(16);
    doc.text(
      "Reporte General",
      20,
      45
    );

    doc.setFontSize(10);
    doc.text(
      `Fecha: ${fecha}`,
      20,
      55
    );

    doc.line(
      20,
      60,
      190,
      60
    );

    doc.setFontSize(12);

    doc.text(
      `Socios: ${residentes}`,
      20,
      80
    );

    doc.text(
      `Pagos: ${pagos}`,
      20,
      95
    );

    doc.text(
      `Adeudos: ${adeudos}`,
      20,
      110
    );

    doc.text(
      `Incidencias: ${incidencias}`,
      20,
      125
    );

    doc.text(
      `Total Cobrado: $${totalCobrado}`,
      20,
      145
    );

    doc.text(
      `Total Adeudado: $${totalAdeudado}`,
      20,
      160
    );

    doc.save(
      "Reporte-General-HabitaPay.pdf"
    );

  };

  return (

    <div className="d-flex flex-column flex-md-row">

      <Sidebar />

      <div className="container-fluid p-4">

        <h1>Dashboard</h1>

        <div className="alert alert-primary shadow-sm border-0 mb-4">

          <h4 className="mb-1">

            Bienvenido {usuario.nombre}

          </h4>

          <small>

            Panel de administración de mesa direactiva.

          </small>

        </div>

        <div className="row mt-4">

          <div className="col-md-3 mb-3">

            <div className="card p-3 shadow border-0 bg-primary text-white">

              <h6>👥 Socios</h6>

              <h2>{residentes}</h2>

            </div>

          </div>

          <div className="col-md-3 mb-3">

            <div className="card p-3 shadow border-0 bg-success text-white">

              <h6>💳 Pagos</h6>

              <h2>{pagos}</h2>

            </div>

          </div>

          <div className="col-md-3 mb-3">

            <div className="card p-3 shadow border-0 bg-danger text-white">

              <h6>💰 Adeudos</h6>

              <h2>{adeudos}</h2>

            </div>

          </div>

          <div className="col-md-3 mb-3">

            <div className="card p-3 shadow border-0 bg-warning">

              <h6>⚠️ Incidencias</h6>

              <h2>{incidencias}</h2>

            </div>

          </div>

        </div>

        <div className="row">

          <div className="col-md-6 mb-3">

            <div className="card shadow border-0 bg-success text-white p-3">

              <h6>💵 Total Cobrado</h6>

              <h2>${totalCobrado}</h2>

            </div>

          </div>

          <div className="col-md-6 mb-3">

            <div className="card shadow border-0 bg-danger text-white p-3">

              <h6>📉 Total Adeudado</h6>

              <h2>${totalAdeudado}</h2>

            </div>

          </div>

        </div>

        <div className="card shadow border-0 p-3 mb-4">

          <h4>
            Resumen Financiero
          </h4>

          <hr />

          <p>
            💵 Cobrado: ${totalCobrado}
          </p>

          <p>
            📉 Adeudado: ${totalAdeudado}
          </p>

          <p>
            👥 Socios: {residentes}
          </p>

        </div>

        <div className="mb-4">

          <button
            className="btn btn-secondary"
            onClick={generarReporteGeneral}
          >
            📄 Reporte General
          </button>

        </div>

        <div className="card p-3 shadow">

          <h4>Últimos Pagos</h4>

          <table className="table">

            <thead>

              <tr>

                <th>Socio</th>
                <th>Monto</th>
                <th>Fecha</th>

              </tr>

            </thead>

            <tbody>

              {pagosRecientes.map((pago) => (

                <tr key={pago.id}>

                  <td>
                    {pago.residente}
                  </td>

                  <td>
                    ${pago.monto}
                  </td>

                  <td>
                    {pago.fecha}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );

}

export default Dashboard;