import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";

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

    window.location.href =
      "/mi-cuenta";

    return null;

  }

  const [residentes, setResidentes] = useState(0);
  const [pagos, setPagos] = useState(0);
  const [adeudos, setAdeudos] = useState(0);
  const [incidencias, setIncidencias] = useState(0);

  const [totalCobrado, setTotalCobrado] = useState(0);
  const [totalAdeudado, setTotalAdeudado] = useState(0);

  const [pagosRecientes, setPagosRecientes] = useState([]);

  useEffect(() => {

    cargarDatos();

  }, []);

  const generarReporteGeneral = () => {

    const doc = new jsPDF();

    const fecha = new Date().toLocaleDateString();

    doc.setFillColor(41, 128, 185);
    doc.rect(0, 0, 210, 30, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text("HABITAPAY", 20, 20);

    doc.setTextColor(0, 0, 0);

    doc.setFontSize(16);
    doc.text("Reporte General", 20, 45);

    doc.setFontSize(10);
    doc.text(`Fecha: ${fecha}`, 20, 55);

    doc.line(20, 60, 190, 60);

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

  const cargarDatos = async () => {

    const totalRes = await totalResidentes();
    const totalPag = await totalPagos();
    const totalAde = await totalAdeudos();
    const totalInc = await totalIncidencias();

    const monto = await montoTotalPagos();
    const adeudado = await montoTotalAdeudos();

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

  return (

    <div className="container mt-4">

      <h1>Dashboard</h1>

      <div className="row mt-4">

        <div className="col-md-3 mb-3">

          <div className="card p-3 shadow">

            <h6>Socios</h6>

            <h2>{residentes}</h2>

          </div>

        </div>

        <div className="col-md-3 mb-3">

          <div className="card p-3 shadow">

            <h6>Pagos</h6>

            <h2>{pagos}</h2>

          </div>

        </div>

        <div className="col-md-3 mb-3">

          <div className="card p-3 shadow">

            <h6>Adeudos</h6>

            <h2>{adeudos}</h2>

          </div>

        </div>

        <div className="col-md-3 mb-3">

          <div className="card p-3 shadow">

            <h6>Incidencias</h6>

            <h2>{incidencias}</h2>

          </div>

        </div>

      </div>

      <div className="row">

        <div className="col-md-6 mb-3">

          <div className="card p-3 shadow">

            <h6>Total Cobrado</h6>

            <h2>
              ${totalCobrado}
            </h2>

          </div>

        </div>

        <div className="col-md-6 mb-3">

          <div className="card p-3 shadow">

            <h6>Total Adeudado</h6>

            <h2>
              ${totalAdeudado}
            </h2>

          </div>

        </div>

      </div>

      <div className="row mb-4">

        <div className="col-md-3 mb-2">

          <a
            href="/socios"
            className="btn btn-primary w-100"
          >
            Socios
          </a>

        </div>

        <div className="col-md-3 mb-2">

          <a
            href="/pagos"
            className="btn btn-success w-100"
          >
            Pagos
          </a>

        </div>

        <div className="col-md-3 mb-2">

          <a
            href="/adeudos"
            className="btn btn-danger w-100"
          >
            Adeudos
          </a>

        </div>

        <div className="col-md-3 mb-2">

          <a
            href="/estado-cuenta"
            className="btn btn-dark w-100"
          >
            Estado de Cuenta
          </a>

        </div>

      </div>

      <div className="row mb-4">

        <div className="col-md-4 mb-2">

          <a
            href="/incidencias"
            className="btn btn-warning w-100"
          >
            Incidencias
          </a>

        </div>

        <div className="col-md-4 mb-2">

          <a
            href="/cuotas"
            className="btn btn-info w-100"
          >
            Cuotas Mensuales
          </a>

        </div>

        <div className="col-md-4 mb-2">

          <button
            className="btn btn-secondary w-100"
            onClick={generarReporteGeneral}
          >
            📄 Reporte General
          </button>

        </div>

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

      <div className="col-md-3 mb-2">

        <a
          href="/comprobantes"
          className="btn btn-success w-100"
        >
          Comprobantes
        </a>

      </div>

    </div>

  );

}

export default Dashboard;