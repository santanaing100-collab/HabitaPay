import { useEffect, useState } from "react";

import {
  obtenerPagos,
  obtenerAdeudos,
  obtenerIncidencias
} from "../firebase/firestore";

function MiCuenta() {

  // =====================================
  // ESTADOS
  // =====================================

  const [usuario, setUsuario] = useState(null);

  const [misPagos, setMisPagos] = useState([]);

  const [misAdeudos, setMisAdeudos] = useState([]);

  const [misIncidencias, setMisIncidencias] = useState([]);

  const [saldoPendiente, setSaldoPendiente] = useState(0);

  const [cargando, setCargando] = useState(true);

  const [error, setError] = useState("");

  // =====================================
  // FORMATO DE MONEDA
  // =====================================

  const formatoMoneda = (valor) => {

    const numero = Number(valor || 0);

    return numero.toLocaleString("es-MX", {
      style: "currency",
      currency: "MXN",
      minimumFractionDigits: 2
    });

  };

  // =====================================
  // CARGAR DATOS
  // =====================================

  useEffect(() => {

    let activo = true;

    const cargarDatos = async () => {

      let usuarioGuardado = null;

      try {

        const datos = localStorage.getItem("usuario");

        usuarioGuardado = datos
          ? JSON.parse(datos)
          : null;

      } catch (error) {

        console.error("Error al leer la sesión:", error);

      }

      if (!usuarioGuardado) {

        window.location.replace("/");

        return;

      }

      if (!activo) return;

      setUsuario(usuarioGuardado);

      try {

        const [
          pagos,
          adeudos,
          incidencias
        ] = await Promise.all([

          obtenerPagos(),

          obtenerAdeudos(),

          obtenerIncidencias()

        ]);

        if (!activo) return;

        const pagosUsuario = (pagos || []).filter(
          (p) =>
            p.residente === usuarioGuardado.nombre
        );

        const adeudosUsuario = (adeudos || []).filter(
          (a) =>
            a.residente === usuarioGuardado.nombre
        );

        const incidenciasUsuario = (incidencias || []).filter(
          (i) =>
            i.residente === usuarioGuardado.nombre
        );

        setMisPagos(pagosUsuario);

        setMisAdeudos(adeudosUsuario);

        setMisIncidencias(incidenciasUsuario);

        // =====================================
        // CALCULAR SALDO PENDIENTE
        // =====================================

        const pendiente = adeudosUsuario

          .filter(
            (a) =>
              String(a.estatus || "")
                .toLowerCase() !== "pagado"
          )

          .reduce(
            (total, adeudo) =>
              total + Number(adeudo.monto || 0),
            0
          );

        setSaldoPendiente(pendiente);

      } catch (error) {

        console.error(
          "Error al cargar Mi Cuenta:",
          error
        );

        if (activo) {

          setError(
            "No se pudo cargar la información. Intenta actualizar la página."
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
  // CERRAR SESIÓN
  // =====================================

  const cerrarSesion = () => {

    localStorage.removeItem("usuario");

    window.location.href = "/";

  };

  // =====================================
  // CALCULAR TOTAL PAGADO
  // =====================================

  const totalPagado = misPagos.reduce(
    (total, pago) =>
      total + Number(pago.monto || 0),
    0
  );

  // =====================================
  // PANTALLA DE CARGA
  // =====================================

  if (cargando) {

    return (

      <div className="container mt-5 text-center">

        <div
          className="spinner-border text-primary"
          role="status"
        >
          <span className="visually-hidden">
            Cargando...
          </span>
        </div>

        <h5 className="mt-3">
          Cargando información...
        </h5>

      </div>

    );

  }

  if (!usuario) {

    return null;

  }

  // =====================================
  // PANTALLA PRINCIPAL
  // =====================================

  return (

    <div className="container mt-4 mb-5">

      {/* =====================================
          BIENVENIDA
      ===================================== */}

      <div className="alert alert-primary shadow-sm border-0 mb-4">

        <h3 className="mb-1">

          👋 Bienvenido, {usuario.nombre}

        </h3>

        <small>
          Portal del vecino | Ferrocarriles Nacionales 830
        </small>

      </div>

      {error && (

        <div className="alert alert-danger">
          {error}
        </div>

      )}

      {/* =====================================
          INFORMACIÓN DEL SOCIO
      ===================================== */}

      <div className="card shadow-sm border-0 p-3 mb-4">

        <h4 className="mb-3">
          👤 Información del Socio
        </h4>

        <p>
          <strong>Nombre:</strong>{" "}
          {usuario.nombre}
        </p>

        <p>
          <strong>Correo:</strong>{" "}
          {usuario.correo || "No registrado"}
        </p>

        <p className="mb-0">
          <strong>Rol:</strong>{" "}
          {usuario.rol}
        </p>

      </div>

      {/* =====================================
          TARJETAS ESTADÍSTICAS
      ===================================== */}

      <div className="row mb-4">

        {/* TOTAL PAGADO */}

        <div className="col-md-3 mb-3">

          <div className="card h-100 p-3 shadow border-0 bg-success text-white">

            <h6>
              💰 Total Pagado
            </h6>

            <h2 className="text-white">
              {formatoMoneda(totalPagado)}
            </h2>

          </div>

        </div>

        {/* SALDO PENDIENTE */}

        <div className="col-md-3 mb-3">

          <div className="card h-100 p-3 shadow border-0 bg-danger text-white">

            <h6>
              ⚠️ Saldo Pendiente
            </h6>

            <h2 className="text-white">
              {formatoMoneda(saldoPendiente)}
            </h2>

          </div>

        </div>

        {/* ADEUDOS */}

        <div className="col-md-2 mb-3">

          <div className="card h-100 p-3 shadow border-0 bg-warning">

            <h6>
              📄 Adeudos
            </h6>

            <h2>
              {misAdeudos.length}
            </h2>

          </div>

        </div>

        {/* PAGOS */}

        <div className="col-md-2 mb-3">

          <div className="card h-100 p-3 shadow border-0 bg-primary text-white">

            <h6>
              💳 Pagos
            </h6>

            <h2>
              {misPagos.length}
            </h2>

          </div>

        </div>

        {/* INCIDENCIAS */}

        <div className="col-md-2 mb-3">

          <div className="card h-100 p-3 shadow border-0 bg-info text-dark">

            <h6>
              ⚠️ Incidencias
            </h6>

            <h2>
              {misIncidencias.length}
            </h2>

          </div>

        </div>

      </div>

      {/* =====================================
          ACCESOS RÁPIDOS
      ===================================== */}

      <div className="row mb-4">

        <div className="col-md-4 mb-2">

          <a
            href="/estado-cuenta"
            className="btn btn-dark w-100"
          >
            📑 Estado de Cuenta
          </a>

        </div>

        <div className="col-md-4 mb-2">

          <a
            href="/incidencias"
            className="btn btn-warning w-100"
          >
            ⚠️ Reportar Incidencia
          </a>

        </div>

        <div className="col-md-4 mb-2">

          <button
            type="button"
            className="btn btn-danger w-100"
            onClick={cerrarSesion}
          >
            🚪 Cerrar Sesión
          </button>

        </div>

      </div>

      {/* =====================================
          RESUMEN PERSONAL
      ===================================== */}

      <div className="card shadow border-0 p-3 mb-4">

        <h4>
          📊 Mi Resumen
        </h4>

        <hr />

        <p>
          ✅ Total pagado:{" "}
          <strong className="text-success">
            {formatoMoneda(totalPagado)}
          </strong>
        </p>

        <p>
          ⚠️ Saldo pendiente:{" "}
          <strong className="text-danger">
            {formatoMoneda(saldoPendiente)}
          </strong>
        </p>

        <p className="mb-0">
          📄 Adeudos registrados:{" "}
          <strong>
            {misAdeudos.length}
          </strong>
        </p>

      </div>

      {/* =====================================
          MIS ADEUDOS
      ===================================== */}

      <div className="card shadow border-0 p-3 mb-4">

        <h4 className="mb-3">
          💰 Mis Adeudos
        </h4>

        {misAdeudos.length === 0 ? (

          <div className="alert alert-success">
            ✅ No tienes adeudos registrados.
          </div>

        ) : (

          <div className="row">

            {misAdeudos.map((adeudo, indice) => {

              const estatus =
                adeudo.estatus || "Pendiente";

              const estadoNormalizado =
                String(estatus).trim().toLowerCase();

              const pagado =
                estadoNormalizado === "pagado";

              const revision = [
                "en revisión",
                "en revision"
              ].includes(estadoNormalizado);

              const color = pagado
                ? "success"
                : revision
                ? "warning"
                : "danger";

              return (

                <div
                  className="col-12 col-lg-6 mb-3"
                  key={adeudo.id || indice}
                >

                  <div className="card h-100 shadow-sm border-0">

                    <div className="card-body">

                      <div className="d-flex justify-content-between align-items-start gap-2 mb-3">

                        <h5 className="mb-0">
                          📄 {adeudo.concepto}
                        </h5>

                        <span
                          className={`badge bg-${color} ${
                            revision ? "text-dark" : ""
                          }`}
                        >
                          {estatus}
                        </span>

                      </div>

                      <h3 className="text-primary">

                        {formatoMoneda(
                          adeudo.monto
                        )}

                      </h3>

                      <p className="text-muted mb-2">

                        📅 Fecha límite:{" "}

                        {adeudo.fechaLimite ||
                          "No especificada"}

                      </p>

                      {/* DETALLE DE GASTOS */}

                      {Array.isArray(adeudo.detalle) &&
                        adeudo.detalle.length > 0 && (

                          <details className="mt-3">

                            <summary
                              className="text-primary"
                              style={{
                                cursor: "pointer",
                                fontWeight: "bold"
                              }}
                            >
                              🧾 Ver detalle del gasto
                            </summary>

                            <div className="bg-light rounded p-3 mt-2">

                              <ul className="list-group list-group-flush">

                                {adeudo.detalle.map(
                                  (item, index) => (

                                    <li
                                      key={index}
                                      className="list-group-item bg-transparent d-flex justify-content-between gap-2"
                                    >

                                      <span>
                                        {item.descripcion}
                                      </span>

                                      <strong>
                                        {formatoMoneda(
                                          item.monto
                                        )}
                                      </strong>

                                    </li>

                                  )
                                )}

                              </ul>

                              <small className="text-muted d-block mt-3">

                                Los conceptos muestran el gasto
                                original. El importe superior
                                corresponde a tu aportación.

                              </small>

                            </div>

                          </details>

                        )}

                    </div>

                  </div>

                </div>

              );

            })}

          </div>

        )}

      </div>

      {/* =====================================
          MIS PAGOS
      ===================================== */}

      <div className="card shadow border-0 p-3 mb-4">

        <h4 className="mb-3">
          💳 Mis Pagos
        </h4>

        <div className="table-responsive">

          <table className="table table-striped table-hover align-middle">

            <thead className="table-dark">

              <tr>

                <th>Fecha</th>

                <th>Monto</th>

                <th>Concepto</th>

              </tr>

            </thead>

            <tbody>

              {misPagos.length === 0 ? (

                <tr>

                  <td colSpan="3" className="text-center text-muted py-4">

                    No tienes pagos registrados.

                  </td>

                </tr>

              ) : (

                misPagos.map((pago, indice) => (

                  <tr key={pago.id || indice}>

                    <td>
                      {pago.fecha || "Sin fecha"}
                    </td>

                    <td className="text-success fw-bold">

                      {formatoMoneda(pago.monto)}

                    </td>

                    <td>
                      {pago.concepto || "Sin concepto"}
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );

}

export default MiCuenta;