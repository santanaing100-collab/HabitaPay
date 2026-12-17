import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";

import {
  agregarPago,
  obtenerPagos,
  obtenerResidentes,
  marcarAdeudoComoPagado
} from "../firebase/firestore";

function Pagos() {
  const [residentes, setResidentes] = useState([]);
  const [residente, setResidente] = useState("");
  const [monto, setMonto] = useState("");
  const [fecha, setFecha] = useState("");
  const [concepto, setConcepto] = useState("");

  const [pagos, setPagos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const moneda = (valor) => {
    const numero = Number(valor || 0);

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

  const mostrarFecha = (valor) => {
    if (!valor) return "Sin fecha";

    if (
      typeof valor === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(valor)
    ) {
      const [anio, mes, dia] = valor.split("-");
      return `${dia}/${mes}/${anio}`;
    }

    return String(valor);
  };

  const cargarPagos = async () => {
    const datos = await obtenerPagos();
    setPagos(Array.isArray(datos) ? datos : []);
  };

  useEffect(() => {
    let activo = true;

    const cargarDatos = async () => {
      try {
        const [datosPagos, datosResidentes] =
          await Promise.all([
            obtenerPagos(),
            obtenerResidentes()
          ]);

        if (!activo) return;

        setPagos(
          Array.isArray(datosPagos) ? datosPagos : []
        );

        setResidentes(
          Array.isArray(datosResidentes)
            ? datosResidentes
            : []
        );
      } catch (err) {
        console.error(err);

        if (activo) {
          setError("No se pudo cargar la información.");
        }
      } finally {
        if (activo) setCargando(false);
      }
    };

    cargarDatos();

    return () => {
      activo = false;
    };
  }, []);

  const guardarPago = async (e) => {
    e.preventDefault();

    if (guardando) return;

    setError("");
    setMensaje("");

    const montoNumero = Number(monto);

    if (
      !residente ||
      !monto.trim() ||
      !fecha ||
      !concepto.trim()
    ) {
      setError("Completa todos los campos.");
      return;
    }

    if (
      !Number.isFinite(montoNumero) ||
      montoNumero <= 0
    ) {
      setError("Introduce un importe válido.");
      return;
    }

    setGuardando(true);

    let pagoRegistrado = false;

    try {
      await agregarPago({
        residente,
        monto: montoNumero,
        fecha,
        concepto: concepto.trim()
      });

      pagoRegistrado = true;

      // Conservamos la función original de Firebase.
      await marcarAdeudoComoPagado(
        residente,
        concepto.trim()
      );

      setResidente("");
      setMonto("");
      setFecha("");
      setConcepto("");

      setMensaje(
        "Pago registrado. Comprueba el estado del adeudo correspondiente."
      );
    } catch (err) {
      console.error(err);

      setError(
        pagoRegistrado
          ? "El pago se guardó, pero no se confirmó la actualización del adeudo. No vuelvas a registrar el mismo pago."
          : "No se pudo confirmar el registro. Revisa el historial antes de intentarlo nuevamente."
      );
    } finally {
      try {
        await cargarPagos();
      } catch (err) {
        console.error(err);
        setError(
          "No se pudo actualizar el historial. Revisa los registros antes de continuar."
        );
      }

      setGuardando(false);
    }
  };

  // =====================================
  // BUSCAR CORREO DEL SOCIO
  // =====================================

  const buscarCorreo = (nombreResidente) => {
    const socio = residentes.find(
      (r) =>
        String(r.nombre || "").trim().toLowerCase() ===
        String(nombreResidente || "").trim().toLowerCase()
    );

    return String(socio?.correo || "").trim();
  };

  // =====================================
  // GENERAR COMPROBANTE PDF
  // =====================================

  const generarReciboPDF = (pago) => {
    const pdf = new jsPDF();

    const referencia = String(pago.id || "sin-referencia");
    const nombre = String(pago.residente || "Sin residente");
    const conceptoPago = String(pago.concepto || "Sin concepto");

    // Adaptamos algunos caracteres para la fuente estándar.
    const textoPDF = (texto) =>
      String(texto)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    pdf.setFillColor(25, 55, 90);
    pdf.rect(0, 0, 210, 37, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(19);
    pdf.setFont("helvetica", "bold");

    pdf.text("HABITAPAY", 105, 17, {
      align: "center"
    });

    pdf.setFontSize(10);
    pdf.text(
      "Ferrocarriles Nacionales 830",
      105,
      27,
      { align: "center" }
    );

    pdf.setTextColor(30, 30, 30);
    pdf.setFontSize(16);
    pdf.text(
      "Comprobante de registro de pago",
      105,
      53,
      { align: "center" }
    );

    pdf.setFontSize(11);
    pdf.setFont("helvetica", "normal");

    let y = 72;

    const escribirCampo = (etiqueta, valor) => {
      pdf.setFont("helvetica", "bold");
      pdf.text(etiqueta, 20, y);

      pdf.setFont("helvetica", "normal");

      const lineas = pdf.splitTextToSize(
        textoPDF(valor),
        110
      );

      pdf.text(lineas, 77, y);

      y += Math.max(11, lineas.length * 6 + 5);
    };

    escribirCampo("Referencia:", referencia);
    escribirCampo("Residente:", nombre);
    escribirCampo("Fecha:", mostrarFecha(pago.fecha));
    escribirCampo("Concepto:", conceptoPago);
    escribirCampo("Importe:", moneda(pago.monto));

    y += 7;

    pdf.setDrawColor(180, 180, 180);
    pdf.line(20, y, 190, y);

    y += 13;

    pdf.setFontSize(10);

    pdf.text(
      "Este documento acredita el registro del pago en HabitaPay.",
      20,
      y
    );

    pdf.text(
      "No acredita por si solo la liquidacion total de adeudos.",
      20,
      y + 7
    );

    pdf.setFontSize(9);
    pdf.setTextColor(100, 100, 100);

    pdf.text(
      "Administracion - Ferrocarriles Nacionales 830",
      105,
      278,
      { align: "center" }
    );

    const archivo = `Recibo_HabitaPay_${referencia
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 50)}.pdf`;

    pdf.save(archivo);
  };

  // =====================================
  // PREPARAR CORREO DEL RECIBO
  // =====================================

  const enviarRecibo = (pago) => {
    setError("");
    setMensaje("");

    const correo = buscarCorreo(pago.residente);

    if (
      !correo ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
    ) {
      setError(
        `No se encontró un correo válido para ${pago.residente}. Revisa el registro del socio.`
      );

      return;
    }

    generarReciboPDF(pago);

    const asunto =
      "Comprobante de pago | Ferrocarriles Nacionales 830";

    const cuerpo = [
      `Estimado/a ${pago.residente}:`,
      "",
      "Le informamos que se ha registrado un pago en HabitaPay.",
      "",
      `Concepto: ${pago.concepto || "Sin concepto"}`,
      `Fecha: ${mostrarFecha(pago.fecha)}`,
      `Importe: ${moneda(pago.monto)}`,
      `Referencia: ${pago.id || "No disponible"}`,
      "",
      "Adjuntamos el comprobante correspondiente.",
      "",
      "Atentamente,",
      "Administración de Ferrocarriles Nacionales 830"
    ].join("\n");

    const enlace =
      `mailto:${correo}` +
      `?subject=${encodeURIComponent(asunto)}` +
      `&body=${encodeURIComponent(cuerpo)}`;

    window.location.href = enlace;

    setMensaje(
      "Se descargó el PDF y se intentó abrir tu correo. Adjunta el archivo, revisa los datos y pulsa Enviar."
    );
  };

  // =====================================
  // FILTRAR Y CALCULAR PAGOS
  // =====================================

  const pagosFiltrados = pagos.filter((pago) => {
    const texto = busqueda.toLowerCase();

    return (
      String(pago.residente || "")
        .toLowerCase()
        .includes(texto) ||
      String(pago.concepto || "")
        .toLowerCase()
        .includes(texto)
    );
  });

  const totalCobrado = pagos.reduce((total, pago) => {
    const valor = Number(pago.monto);

    return total + (
      Number.isFinite(valor) ? valor : 0
    );
  }, 0);

  // =====================================
  // PANTALLA PRINCIPAL
  // =====================================

  return (
    <div className="container-fluid px-3 px-md-4 mt-4 mb-5">

      <h1 className="fw-bold mb-3">
        💳 Gestión de Pagos
      </h1>

      <p className="text-muted">
        Ferrocarriles Nacionales 830
      </p>

      <div className="row mb-4">

        <div className="col-12 col-md-6 mb-3">
          <div className="card bg-success text-white shadow border-0 h-100">
            <div className="card-body">
              <h6>💰 Total Cobrado</h6>
              <h2 className="text-white mb-0">
                {moneda(totalCobrado)}
              </h2>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 mb-3">
          <div className="card bg-primary text-white shadow border-0 h-100">
            <div className="card-body">
              <h6>💳 Pagos Registrados</h6>
              <h2 className="text-white mb-0">
                {pagos.length}
              </h2>
            </div>
          </div>
        </div>

      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="alert alert-success" role="status">
          {mensaje}
        </div>
      )}

      {/* REGISTRAR PAGO */}

      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body">

          <h4 className="mb-4">
            ➕ Registrar Pago
          </h4>

          <form onSubmit={guardarPago}>
            <div className="row">

              <div className="col-12 col-md-6 mb-3">
                <label
                  htmlFor="pago-residente"
                  className="form-label fw-bold"
                >
                  Residente
                </label>

                <select
                  id="pago-residente"
                  className="form-select"
                  value={residente}
                  onChange={(e) =>
                    setResidente(e.target.value)
                  }
                  required
                >
                  <option value="">
                    Selecciona un residente
                  </option>

                  {residentes.map((r) => (
                    <option key={r.id} value={r.nombre}>
                      {r.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-md-6 mb-3">
                <label
                  htmlFor="pago-monto"
                  className="form-label fw-bold"
                >
                  Importe
                </label>

                <input
                  id="pago-monto"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="form-control"
                  value={monto}
                  onChange={(e) =>
                    setMonto(e.target.value)
                  }
                  required
                />
              </div>

              <div className="col-12 col-md-6 mb-3">
                <label
                  htmlFor="pago-fecha"
                  className="form-label fw-bold"
                >
                  Fecha
                </label>

                <input
                  id="pago-fecha"
                  type="date"
                  className="form-control"
                  value={fecha}
                  onChange={(e) =>
                    setFecha(e.target.value)
                  }
                  required
                />
              </div>

              <div className="col-12 col-md-6 mb-3">
                <label
                  htmlFor="pago-concepto"
                  className="form-label fw-bold"
                >
                  Concepto
                </label>

                <input
                  id="pago-concepto"
                  type="text"
                  className="form-control"
                  value={concepto}
                  onChange={(e) =>
                    setConcepto(e.target.value)
                  }
                  required
                />
              </div>

            </div>

            <button
              type="submit"
              className="btn btn-success w-100"
              disabled={guardando || cargando}
            >
              {guardando
                ? "Guardando pago..."
                : "💾 Registrar Pago"}
            </button>
          </form>

        </div>
      </div>

      {/* BUSCADOR */}

      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body">

          <h5>🔎 Buscar Pago</h5>

          <input
            type="search"
            className="form-control"
            placeholder="Buscar residente o concepto..."
            value={busqueda}
            onChange={(e) =>
              setBusqueda(e.target.value)
            }
          />

          <small className="text-muted d-block mt-2">
            Mostrando {pagosFiltrados.length} de{" "}
            {pagos.length} pagos
          </small>

        </div>
      </div>

      {/* HISTORIAL */}

      {cargando ? (
        <p>Cargando pagos...</p>
      ) : pagosFiltrados.length === 0 ? (
        <div className="alert alert-info">
          No se encontraron pagos.
        </div>
      ) : (
        <>
          {/* TABLA PARA ORDENADORES */}

          <div className="d-none d-md-block">
            <div className="card shadow-sm border-0">
              <div className="card-body">

                <h4>📋 Historial de Pagos</h4>

                <div className="table-responsive">
                  <table className="table table-striped table-hover align-middle">

                    <thead className="table-dark">
                      <tr>
                        <th>Residente</th>
                        <th>Monto</th>
                        <th>Fecha</th>
                        <th>Concepto</th>
                        <th>Recibo</th>
                      </tr>
                    </thead>

                    <tbody>
                      {pagosFiltrados.map((pago) => (
                        <tr key={pago.id}>

                          <td>{pago.residente}</td>

                          <td className="fw-bold text-success">
                            {moneda(pago.monto)}
                          </td>

                          <td>
                            {mostrarFecha(pago.fecha)}
                          </td>

                          <td>{pago.concepto}</td>

                          <td>
                            <button
                              type="button"
                              className="btn btn-outline-success btn-sm"
                              onClick={() =>
                                enviarRecibo(pago)
                              }
                            >
                              📧 Preparar recibo
                            </button>
                          </td>

                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>

              </div>
            </div>
          </div>

          {/* TARJETAS PARA MÓVILES */}

          <div className="d-md-none">

            <h4 className="mb-3">
              📋 Historial de Pagos
            </h4>

            {pagosFiltrados.map((pago) => (
              <div
                className="card shadow-sm border-0 mb-3"
                key={pago.id}
              >
                <div className="card-body">

                  <h5 className="text-primary fw-bold">
                    👤 {pago.residente}
                  </h5>

                  <hr />

                  <p>
                    <strong>Concepto:</strong><br />
                    {pago.concepto}
                  </p>

                  <p>
                    <strong>Fecha:</strong><br />
                    {mostrarFecha(pago.fecha)}
                  </p>

                  <h3 className="text-success">
                    {moneda(pago.monto)}
                  </h3>

                  <button
                    type="button"
                    className="btn btn-success w-100 mt-2"
                    onClick={() =>
                      enviarRecibo(pago)
                    }
                  >
                    📧 Preparar y enviar recibo
                  </button>

                </div>
              </div>
            ))}

          </div>
        </>
      )}

    </div>
  );
}

export default Pagos;