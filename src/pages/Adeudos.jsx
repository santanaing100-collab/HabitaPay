import { useEffect, useState } from "react";

import {
  agregarAdeudo,
  obtenerAdeudos
} from "../firebase/firestore";

function Adeudos() {

  // =====================================
  // ESTADOS DEL FORMULARIO
  // =====================================

  const [residente, setResidente] = useState("");
  const [monto, setMonto] = useState("");
  const [fechaLimite, setFechaLimite] = useState("");
  const [concepto, setConcepto] = useState("");

  // =====================================
  // ESTADOS GENERALES
  // =====================================

  const [adeudos, setAdeudos] = useState([]);
  const [busqueda, setBusqueda] = useState("");

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // =====================================
  // FORMATO DE MONEDA
  // =====================================

  const formatoMoneda = (valor) => {

    const numero = Number(valor || 0);

    return Number.isFinite(numero)
      ? numero.toLocaleString("es-MX", {
        style: "currency",
        currency: "MXN",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
      : "$0.00";

  };

  // =====================================
  // CARGAR ADEUDOS
  // =====================================

  const cargarAdeudos = async () => {

    try {

      setError("");

      const datos = await obtenerAdeudos();

      setAdeudos(
        Array.isArray(datos) ? datos : []
      );

    } catch (error) {

      console.error(
        "Error al cargar adeudos:",
        error
      );

      setError(
        "No se pudieron cargar los adeudos."
      );

    } finally {

      setCargando(false);

    }

  };

  useEffect(() => {

    cargarAdeudos();

  }, []);

  // =====================================
  // REGISTRAR ADEUDO
  // =====================================

  const guardarAdeudo = async (e) => {

    e.preventDefault();

    if (guardando) return;

    setError("");
    setMensaje("");

    const montoNumero = Number(monto);

    if (
      !residente.trim() ||
      !fechaLimite ||
      !concepto.trim() ||
      !monto.trim()
    ) {

      setError(
        "Por favor, completa todos los campos."
      );

      return;

    }

    if (
      !Number.isFinite(montoNumero) ||
      montoNumero <= 0
    ) {

      setError(
        "Introduce un monto válido mayor que cero."
      );

      return;

    }

    try {

      setGuardando(true);

      await agregarAdeudo({

        residente: residente.trim(),

        monto: montoNumero,

        fechaLimite,

        concepto: concepto.trim(),

        estatus: "Pendiente"

      });

      setMensaje(
        "Adeudo registrado correctamente."
      );

      setResidente("");
      setMonto("");
      setFechaLimite("");
      setConcepto("");

      await cargarAdeudos();

    } catch (error) {

      console.error(
        "Error al registrar adeudo:",
        error
      );

      setError(
        "No se pudo completar la operación. Comprueba los adeudos antes de volver a intentarlo."
      );

    } finally {

      setGuardando(false);

    }

  };

  // =====================================
  // FILTRAR ADEUDOS PENDIENTES
  // =====================================

  const adeudosPendientes = adeudos.filter(
    (adeudo) => {

      const estatus = String(
        adeudo.estatus || ""
      ).trim().toLowerCase();

      return estatus !== "pagado";

    }
  );

  // =====================================
  // BUSCADOR
  // =====================================

  const adeudosFiltrados = adeudosPendientes.filter(
    (adeudo) => {

      const texto = busqueda
        .trim()
        .toLowerCase();

      const nombre = String(
        adeudo.residente || ""
      ).toLowerCase();

      const descripcion = String(
        adeudo.concepto || ""
      ).toLowerCase();

      return (
        nombre.includes(texto) ||
        descripcion.includes(texto)
      );

    }
  );

  // =====================================
  // CALCULAR TOTAL PENDIENTE
  // =====================================

  const totalPendiente = adeudosPendientes.reduce(
    (total, adeudo) => {

      const valor = Number(adeudo.monto || 0);

      return total + (
        Number.isFinite(valor) ? valor : 0
      );

    },
    0
  );

  // =====================================
  // COLOR DEL ESTATUS
  // =====================================

  const obtenerColorEstatus = (estatus) => {

    const estado = String(
      estatus || ""
    ).trim().toLowerCase();

    if (estado === "pagado") {
      return "success";
    }

    if (
      estado === "en revisión" ||
      estado === "en revision"
    ) {
      return "warning";
    }

    return "danger";

  };

  // =====================================
  // PRESENTACIÓN DE FECHAS
  // =====================================

  const mostrarFecha = (fecha) => {

    if (!fecha) {
      return "No especificada";
    }

    if (
      typeof fecha === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ) {

      const [anio, mes, dia] = fecha.split("-");

      return `${dia}/${mes}/${anio}`;

    }

    return String(fecha);

  };

  // =====================================
  // PANTALLA PRINCIPAL
  // =====================================

  return (

    <div className="container-fluid px-3 px-md-4 mt-4 mb-5">

      {/* =====================================
          ENCABEZADO
      ===================================== */}

      <div className="mb-4">

        <h1 className="fw-bold">
          💰 Gestión de Adeudos
        </h1>

        <p className="text-muted">
          Administración de adeudos de
          Ferrocarriles Nacionales 830
        </p>

      </div>

      {/* =====================================
          TARJETAS DE RESUMEN
      ===================================== */}

      <div className="row mb-4">

        <div className="col-12 col-md-6 mb-3">

          <div className="card bg-danger text-white shadow border-0 h-100">

            <div className="card-body">

              <h6>
                ⚠️ Total pendiente
              </h6>

              <h2 className="mb-0 text-white">
                {formatoMoneda(totalPendiente)}
              </h2>

            </div>

          </div>

        </div>

        <div className="col-12 col-md-6 mb-3">

          <div className="card bg-warning shadow border-0 h-100">

            <div className="card-body">

              <h6>
                📄 Adeudos sin pagar
              </h6>

              <h2 className="mb-0">
                {adeudosPendientes.length}
              </h2>

            </div>

          </div>

        </div>

      </div>

      {/* =====================================
          FORMULARIO DE REGISTRO
      ===================================== */}

      <div className="card shadow-sm border-0 mb-4">

        <div className="card-body">

          <h4 className="mb-4">
            ➕ Registrar Adeudo
          </h4>

          {error && (

            <div
              className="alert alert-danger"
              role="alert"
            >
              {error}
            </div>

          )}

          {mensaje && (

            <div
              className="alert alert-success"
              role="status"
            >
              ✅ {mensaje}
            </div>

          )}

          <form onSubmit={guardarAdeudo}>

            <div className="row">

              {/* RESIDENTE */}

              <div className="col-12 col-md-6 mb-3">

                <label
                  htmlFor="adeudo-residente"
                  className="form-label fw-bold"
                >
                  👤 Residente
                </label>

                <input
                  id="adeudo-residente"
                  type="text"
                  className="form-control"
                  placeholder="Nombre del residente"
                  value={residente}
                  onChange={(e) =>
                    setResidente(e.target.value)
                  }
                  required
                />

              </div>

              {/* MONTO */}

              <div className="col-12 col-md-6 mb-3">

                <label
                  htmlFor="adeudo-monto"
                  className="form-label fw-bold"
                >
                  💰 Monto
                </label>

                <input
                  id="adeudo-monto"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="form-control"
                  placeholder="0.00"
                  value={monto}
                  onChange={(e) =>
                    setMonto(e.target.value)
                  }
                  required
                />

              </div>

              {/* FECHA LÍMITE */}

              <div className="col-12 col-md-6 mb-3">

                <label
                  htmlFor="adeudo-fecha"
                  className="form-label fw-bold"
                >
                  📅 Fecha límite
                </label>

                <input
                  id="adeudo-fecha"
                  type="date"
                  className="form-control"
                  value={fechaLimite}
                  onChange={(e) =>
                    setFechaLimite(e.target.value)
                  }
                  required
                />

              </div>

              {/* CONCEPTO */}

              <div className="col-12 col-md-6 mb-3">

                <label
                  htmlFor="adeudo-concepto"
                  className="form-label fw-bold"
                >
                  📝 Concepto
                </label>

                <input
                  id="adeudo-concepto"
                  type="text"
                  className="form-control"
                  placeholder="Ej. Cuota de mantenimiento"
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
              className="btn btn-danger w-100"
              disabled={guardando}
            >

              {guardando
                ? "Registrando..."
                : "💾 Registrar Adeudo"}

            </button>

          </form>

        </div>

      </div>

      {/* =====================================
          BUSCADOR
      ===================================== */}

      <div className="card shadow-sm border-0 mb-4">

        <div className="card-body">

          <h5 className="mb-3">
            🔎 Buscar Adeudo
          </h5>

          <input
            type="search"
            className="form-control"
            placeholder="Buscar residente o concepto..."
            aria-label="Buscar adeudos"
            value={busqueda}
            onChange={(e) =>
              setBusqueda(e.target.value)
            }
          />

          <small className="text-muted d-block mt-2">

            Mostrando {adeudosFiltrados.length} de{" "}
            {adeudosPendientes.length} adeudos pendientes

          </small>

        </div>

      </div>

      {/* =====================================
          ESTADO DE CARGA
      ===================================== */}

      {cargando && (

        <div className="text-center my-4">

          <div
            className="spinner-border text-primary"
            role="status"
          >
            <span className="visually-hidden">
              Cargando...
            </span>
          </div>

          <p className="mt-2">
            Cargando adeudos...
          </p>

        </div>

      )}

      {/* =====================================
          SIN RESULTADOS
      ===================================== */}

      {!cargando &&
        adeudosFiltrados.length === 0 && (

          <div className="alert alert-info">

            No se encontraron adeudos pendientes
            con los criterios seleccionados.

          </div>

        )}

      {/* =====================================
          TABLA PARA ORDENADORES
      ===================================== */}

      {!cargando &&
        adeudosFiltrados.length > 0 && (

          <div className="d-none d-md-block">

            <div className="card shadow-sm border-0">

              <div className="card-body">

                <h4 className="mb-3">
                  📋 Lista de Adeudos
                </h4>

                <div className="table-responsive">

                  <table className="table table-striped table-hover align-middle">

                    <thead className="table-dark">

                      <tr>

                        <th>Residente</th>

                        <th>Monto</th>

                        <th>Fecha límite</th>

                        <th>Concepto</th>

                        <th>Estatus</th>

                      </tr>

                    </thead>

                    <tbody>

                      {adeudosFiltrados.map(
                        (adeudo) => (

                          <tr key={adeudo.id}>

                            <td className="fw-bold">

                              {adeudo.residente || "-"}

                            </td>

                            <td className="text-danger fw-bold">

                              {formatoMoneda(adeudo.monto)}

                            </td>

                            <td>

                              {mostrarFecha(adeudo.fechaLimite)}

                            </td>

                            <td>

                              {adeudo.concepto || "-"}

                            </td>

                            <td>

                              <span
                                className={`badge bg-${obtenerColorEstatus(
                                  adeudo.estatus
                                )}`}
                              >

                                {adeudo.estatus || "Pendiente"}

                              </span>

                            </td>

                          </tr>

                        )
                      )}

                    </tbody>

                  </table>

                </div>

              </div>

            </div>

          </div>

        )}

      {/* =====================================
          TARJETAS PARA MÓVILES
      ===================================== */}

      {!cargando &&
        adeudosFiltrados.length > 0 && (

          <div className="d-md-none">

            <h4 className="mb-3">
              📋 Lista de Adeudos
            </h4>

            <div className="row">

              {adeudosFiltrados.map(
                (adeudo) => (

                  <div
                    className="col-12 mb-3"
                    key={adeudo.id}
                  >

                    <div className="card shadow-sm border-0">

                      <div className="card-body">

                        {/* RESIDENTE */}

                        <h5
                          className="fw-bold text-primary mb-3"
                          style={{
                            overflowWrap: "anywhere"
                          }}
                        >

                          👤 {adeudo.residente || "Sin residente"}

                        </h5>

                        <hr />

                        {/* MONTO */}

                        <div className="mb-3">

                          <strong>
                            💰 Importe pendiente:
                          </strong>

                          <h3 className="text-danger mt-2">

                            {formatoMoneda(
                              adeudo.monto
                            )}

                          </h3>

                        </div>

                        {/* FECHA */}

                        <p className="mb-3">

                          <strong>
                            📅 Fecha límite:
                          </strong>

                          <br />

                          {mostrarFecha(
                            adeudo.fechaLimite
                          )}

                        </p>

                        {/* CONCEPTO */}

                        <p
                          className="mb-3"
                          style={{
                            overflowWrap: "anywhere"
                          }}
                        >

                          <strong>
                            📝 Concepto:
                          </strong>

                          <br />

                          {adeudo.concepto || "-"}

                        </p>

                        {/* ESTATUS */}

                        <div className="mb-2">

                          <strong>
                            📊 Estatus:
                          </strong>

                          <br />

                          <span
                            className={`badge mt-2 bg-${obtenerColorEstatus(
                              adeudo.estatus
                            )}`}
                          >

                            {adeudo.estatus || "Pendiente"}

                          </span>

                        </div>

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          </div>

        )}

    </div>

  );

}

export default Adeudos;