import { useEffect, useState } from "react";

import {
  obtenerPagos,
  obtenerAdeudos,
  obtenerResidentes
} from "../firebase/firestore";

function InformeMensual() {

  const hoy = new Date();

  const [mes, setMes] = useState(
    String(hoy.getMonth() + 1).padStart(2, "0")
  );

  const [anio, setAnio] = useState(
    String(hoy.getFullYear())
  );

  const [pagos, setPagos] = useState([]);
  const [adeudos, setAdeudos] = useState([]);
  const [residentes, setResidentes] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // CARGAR INFORMACIÓN
  // =====================================

  useEffect(() => {

    let activo = true;

    const cargarDatos = async () => {

      try {

        const [
          datosPagos,
          datosAdeudos,
          datosResidentes
        ] = await Promise.all([
          obtenerPagos(),
          obtenerAdeudos(),
          obtenerResidentes()
        ]);

        if (!activo) return;

        setPagos(
          Array.isArray(datosPagos) ? datosPagos : []
        );

        setAdeudos(
          Array.isArray(datosAdeudos) ? datosAdeudos : []
        );

        setResidentes(
          Array.isArray(datosResidentes) ? datosResidentes : []
        );

      } catch (err) {

        console.error(err);

        if (activo) {
          setError(
            "No se pudo cargar la información financiera."
          );
        }

      } finally {

        if (activo) {
          setCargando(false);
        }

      }

    };

    cargarDatos();

    return () => {
      activo = false;
    };

  }, []);

  // =====================================
  // FORMATO MONETARIO
  // =====================================

  const moneda = (valor) => {

    const numero = Number(valor);

    if (!Number.isFinite(numero)) {
      return "Importe no válido";
    }

    return numero.toLocaleString("es-MX", {
      style: "currency",
      currency: "MXN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  };

  // =====================================
  // FECHAS
  // =====================================

  const fechaTexto = (fecha) => {

    if (!fecha) return "Sin fecha";

    if (
      typeof fecha === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ) {

      const [a, m, d] = fecha.split("-");

      return `${d}/${m}/${a}`;

    }

    return String(fecha);

  };

  const correspondeAlMes = (fecha) => {

    if (
      typeof fecha !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ) {
      return false;
    }

    return fecha.slice(0, 7) === `${anio}-${mes}`;

  };

  // =====================================
  // FILTRAR PAGOS DEL MES
  // =====================================

  const pagosMes = pagos.filter(
    (pago) => correspondeAlMes(pago.fecha)
  );

  // =====================================
  // TOTAL COBRADO
  // =====================================

  const totalCobrado = pagosMes.reduce(
    (total, pago) => {

      const importe = Number(pago.monto);

      return total + (
        Number.isFinite(importe) ? importe : 0
      );

    },
    0
  );

  // =====================================
  // ADEUDOS CON VENCIMIENTO EN EL MES
  // =====================================

  const adeudosMes = adeudos.filter(
    (adeudo) => correspondeAlMes(adeudo.fechaLimite)
  );

  const totalAdeudosMes = adeudosMes.reduce(
    (total, adeudo) => {

      const importe = Number(adeudo.monto);

      return total + (
        Number.isFinite(importe) ? importe : 0
      );

    },
    0
  );

  // =====================================
  // NOMBRE DEL PERIODO
  // =====================================

  const nombreMes = new Intl.DateTimeFormat(
    "es-MX",
    { month: "long" }
  ).format(
    new Date(Number(anio), Number(mes) - 1, 1)
  );

  // =====================================
  // EXPORTAR PDF
  // =====================================

  const exportarPDF = () => {
    window.print();
  };

  // =====================================
  // VISTA
  // =====================================

  return (

    <div className="container-fluid px-3 px-md-4 mt-4 mb-5">

      <style>
        {`
          @media print {

            body {
              background: white !important;
              color: black !important;
            }

            body * {
              visibility: hidden !important;
            }

            #informe-imprimible,
            #informe-imprimible * {
              visibility: visible !important;
            }

            #informe-imprimible {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              padding: 15px !important;
              background: white !important;
              color: black !important;
            }

            #informe-imprimible .card {
              border: 1px solid #ddd !important;
              box-shadow: none !important;
              break-inside: avoid;
            }

            #informe-imprimible .card * {
              color: black !important;
            }

            #informe-imprimible .table-responsive {
              overflow: visible !important;
            }

            #informe-imprimible table {
              width: 100% !important;
              font-size: 11px;
            }

            #informe-imprimible tr {
              break-inside: avoid;
            }

            @page {
              size: A4;
              margin: 12mm;
            }
          }
        `}
      </style>

      {/* ENCABEZADO */}

      <div className="mb-4">

        <h1 className="fw-bold">
          📊 Informes Financieros
        </h1>

        <p className="text-muted">
          Ferrocarriles Nacionales 830
        </p>

      </div>

      {/* SELECCIÓN DEL PERIODO */}

      <div className="card shadow-sm border-0 mb-4">

        <div className="card-body">

          <h5 className="mb-3">
            📅 Seleccionar periodo
          </h5>

          <div className="row g-3">

            <div className="col-12 col-md-5">

              <label
                htmlFor="informe-mes"
                className="form-label"
              >
                Mes
              </label>

              <select
                id="informe-mes"
                className="form-select"
                value={mes}
                onChange={(e) =>
                  setMes(e.target.value)
                }
              >

                {[
                  "Enero",
                  "Febrero",
                  "Marzo",
                  "Abril",
                  "Mayo",
                  "Junio",
                  "Julio",
                  "Agosto",
                  "Septiembre",
                  "Octubre",
                  "Noviembre",
                  "Diciembre"
                ].map((nombre, i) => (

                  <option
                    key={i}
                    value={String(i + 1).padStart(2, "0")}
                  >
                    {nombre}
                  </option>

                ))}

              </select>

            </div>

            <div className="col-12 col-md-4">

              <label
                htmlFor="informe-anio"
                className="form-label"
              >
                Año
              </label>

              <input
                id="informe-anio"
                type="number"
                min="2020"
                max="2100"
                className="form-control"
                value={anio}
                onChange={(e) => {

                  const valor = e.target.value;

                  if (
                    /^\d{0,4}$/.test(valor)
                  ) {
                    setAnio(valor);
                  }

                }}
              />

            </div>

            <div className="col-12 col-md-3 d-flex align-items-end">

              <button
                type="button"
                className="btn btn-primary w-100"
                onClick={exportarPDF}
                disabled={
                  cargando ||
                  !/^\d{4}$/.test(anio) ||
                  Number(anio) < 2020
                }
              >
                📄 Guardar PDF
              </button>

            </div>

          </div>

        </div>

      </div>

      {error && (

        <div className="alert alert-danger">
          {error}
        </div>

      )}

      {cargando ? (

        <div className="text-center py-5">

          <div
            className="spinner-border text-primary"
            role="status"
          />

          <p className="mt-3">
            Cargando información financiera...
          </p>

        </div>

      ) : (

        <div id="informe-imprimible">

          {/* CABECERA DEL INFORME */}

          <div className="text-center mb-4">

            <h2 className="fw-bold">
              Informe Financiero Mensual
            </h2>

            <h4>
              Ferrocarriles Nacionales 830
            </h4>

            <p className="text-muted">

              Periodo: {nombreMes} de {anio}

            </p>

          </div>

          {/* RESUMEN */}

          <div className="row mb-4">

            <div className="col-12 col-md-6 mb-3">

              <div className="card bg-success text-white shadow border-0 h-100">

                <div className="card-body">

                  <h6>
                    💰 Total cobrado durante el mes
                  </h6>

                  <h2 className="text-white">

                    {moneda(totalCobrado)}

                  </h2>

                </div>

              </div>

            </div>

            <div className="col-12 col-md-6 mb-3">

              <div className="card bg-primary text-white shadow border-0 h-100">

                <div className="card-body">

                  <h6>
                    💳 Pagos registrados
                  </h6>

                  <h2 className="text-white">

                    {pagosMes.length}

                  </h2>

                </div>

              </div>

            </div>

            <div className="col-12 col-md-6 mb-3">

              <div className="card bg-warning border-0 shadow h-100">

                <div className="card-body">

                  <h6>
                    📄 Adeudos con vencimiento en el mes
                  </h6>

                  <h2>

                    {moneda(totalAdeudosMes)}

                  </h2>

                  <small>
                    No representa necesariamente
                    el saldo pendiente actual.
                  </small>

                </div>

              </div>

            </div>

            <div className="col-12 col-md-6 mb-3">

              <div className="card bg-info border-0 shadow h-100">

                <div className="card-body">

                  <h6>
                    👥 Residentes registrados
                  </h6>

                  <h2>

                    {residentes.length}

                  </h2>

                  <small>
                    Total actual de residentes.
                  </small>

                </div>

              </div>

            </div>

          </div>

          {/* DETALLE DE PAGOS */}

          <div className="card shadow-sm border-0 mb-4">

            <div className="card-body">

              <h4 className="mb-3">
                🧾 Pagos recibidos
              </h4>

              <div className="table-responsive">

                <table className="table table-striped align-middle">

                  <thead className="table-dark">

                    <tr>

                      <th>Fecha</th>
                      <th>Residente</th>
                      <th>Concepto</th>
                      <th>Importe</th>

                    </tr>

                  </thead>

                  <tbody>

                    {pagosMes.length === 0 ? (

                      <tr>

                        <td
                          colSpan="4"
                          className="text-center py-4"
                        >
                          Sin pagos en este periodo.
                        </td>

                      </tr>

                    ) : (

                      pagosMes.map((pago, index) => (

                        <tr key={pago.id || index}>

                          <td>
                            {fechaTexto(pago.fecha)}
                          </td>

                          <td>
                            {pago.residente || "-"}
                          </td>

                          <td>
                            {pago.concepto || "-"}
                          </td>

                          <td className="fw-bold">
                            {moneda(pago.monto)}
                          </td>

                        </tr>

                      ))

                    )}

                  </tbody>

                </table>

              </div>

            </div>

          </div>

          {/* AVISO */}

          <div className="alert alert-light border">

            <strong>Nota:</strong> Este informe
            resume los pagos utilizando las fechas
            registradas en HabitaPay.

            Los adeudos se agrupan por su fecha
            límite y el número de residentes
            corresponde al registro actual.

            No incluye todavía el cálculo de
            gastos ni un balance contable completo.

          </div>

          <div className="text-center text-muted mt-4">

            <small>
              HabitaPay | Ferrocarriles Nacionales 830
            </small>

          </div>

        </div>

      )}

    </div>

  );

}

export default InformeMensual;