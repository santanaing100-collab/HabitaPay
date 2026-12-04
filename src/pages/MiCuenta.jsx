import { useEffect, useState } from "react";
import {
  obtenerPagos,
  obtenerAdeudos,
  obtenerIncidencias
} from "../firebase/firestore";

function MiCuenta() {

  const usuarioStorage =
  JSON.parse(
    localStorage.getItem(
      "usuario"
    )
  );

if (
  !usuarioStorage
) {

  window.location.href =
    "/";

  return null;

}

  const [usuario, setUsuario] = useState(null);
  const [misPagos, setMisPagos] = useState([]);
  const [misAdeudos, setMisAdeudos] = useState([]);
  const [misIncidencias, setMisIncidencias] = useState([]);

  const [saldoPendiente, setSaldoPendiente] =
    useState(0);

  useEffect(() => {

    cargarDatos();

  }, []);

  const cargarDatos = async () => {

    const usuarioGuardado =
      JSON.parse(
        localStorage.getItem(
          "usuario"
        )
      );

    if (!usuarioGuardado) return;

    setUsuario(usuarioGuardado);

    const pagos =
      await obtenerPagos();

    const adeudos =
      await obtenerAdeudos();

    const incidencias =
      await obtenerIncidencias();

    const pagosUsuario =
      pagos.filter(
        (p) =>
          p.residente ===
          usuarioGuardado.nombre
      );

    const adeudosUsuario =
      adeudos.filter(
        (a) =>
          a.residente ===
          usuarioGuardado.nombre
      );

    const incidenciasUsuario =
      incidencias.filter(
        (i) =>
          i.residente ===
          usuarioGuardado.nombre
      );

    setMisPagos(pagosUsuario);
    setMisAdeudos(adeudosUsuario);
    setMisIncidencias(
      incidenciasUsuario
    );

    const pendiente =
      adeudosUsuario
        .filter(
          (a) =>
            a.estatus !== "Pagado"
        )
        .reduce(
          (total, adeudo) =>
            total +
            Number(
              adeudo.monto || 0
            ),
          0
        );

    setSaldoPendiente(
      pendiente
    );

  };

  const cerrarSesion = () => {

    localStorage.removeItem(
      "usuario"
    );

    window.location.href = "/";

  };

  if (!usuario) {

    return (

      <div className="container mt-5">

        <h3>Cargando...</h3>

      </div>

    );

  }

  const totalPagado =
    misPagos.reduce(
      (total, pago) =>
        total +
        Number(
          pago.monto || 0
        ),
      0
    );

  return (

    <div className="container mt-4">

      <h1>
        Bienvenido,
        {" "}
        {usuario.nombre}
      </h1>

      <div className="card p-3 mb-4">

        <h4>
          Información del Socio
        </h4>

        <p>
          <strong>Nombre:</strong>
          {" "}
          {usuario.nombre}
        </p>

        <p>
          <strong>Correo:</strong>
          {" "}
          {usuario.correo}
        </p>

        <p>
          <strong>Rol:</strong>
          {" "}
          {usuario.rol}
        </p>

      </div>

      <div className="row mb-4">

        <div className="col-md-3 mb-3">

          <div className="card p-3 shadow">

            <h6>💰 Total Pagado</h6>

            <h2 className="text-success">
              ${totalPagado}
            </h2>

          </div>

        </div>

        <div className="col-md-3 mb-3">

          <div className="card p-3 shadow">

            <h6>⚠️ Saldo Pendiente</h6>

            <h2 className="text-danger">
              ${saldoPendiente}
            </h2>

          </div>

        </div>

        <div className="col-md-2 mb-3">

          <div className="card p-3 shadow">

            <h6>Adeudos</h6>

            <h2>
              {misAdeudos.length}
            </h2>

          </div>

        </div>

        <div className="col-md-2 mb-3">

          <div className="card p-3 shadow">

            <h6>Pagos</h6>

            <h2>
              {misPagos.length}
            </h2>

          </div>

        </div>

        <div className="col-md-2 mb-3">

          <div className="card p-3 shadow">

            <h6>Incidencias</h6>

            <h2>
              {misIncidencias.length}
            </h2>

          </div>

        </div>

      </div>

      <div className="row mb-4">

        <div className="col-md-4">

          <a
            href="/estado-cuenta"
            className="btn btn-dark w-100"
          >
            Estado de Cuenta
          </a>

        </div>

        <div className="col-md-4">

          <a
            href="/incidencias"
            className="btn btn-warning w-100"
          >
            Reportar Incidencia
          </a>

        </div>

        <div className="col-md-4">

          <button
            className="btn btn-danger w-100"
            onClick={
              cerrarSesion
            }
          >
            Cerrar Sesión
          </button>

        </div>

      </div>

      <div className="card p-3 mb-4">

        <h4>
          Mis Adeudos
        </h4>

        <table className="table">

          <thead>

            <tr>

              <th>
                Concepto
              </th>

              <th>
                Monto
              </th>

              <th>
                Fecha Límite
              </th>

              <th>
                Estatus
              </th>

            </tr>

          </thead>

          <tbody>

            {misAdeudos.map(
              (adeudo) => (

                <tr
                  key={
                    adeudo.id
                  }
                >

                  <td>
                    {
                      adeudo.concepto
                    }
                  </td>

                  <td>
                    $
                    {
                      adeudo.monto
                    }
                  </td>

                  <td>
                    {
                      adeudo.fechaLimite
                    }
                  </td>

                  <td>

                    <span
                      className={
                        adeudo.estatus ===
                        "Pagado"
                          ? "badge bg-success"
                          : "badge bg-danger"
                      }
                    >
                      {
                        adeudo.estatus
                      }
                    </span>

                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

      </div>

      <div className="card p-3">

        <h4>
          Mis Pagos
        </h4>

        <table className="table">

          <thead>

            <tr>

              <th>
                Fecha
              </th>

              <th>
                Monto
              </th>

              <th>
                Concepto
              </th>

            </tr>

          </thead>

          <tbody>

            {misPagos.map(
              (pago) => (

                <tr
                  key={
                    pago.id
                  }
                >

                  <td>
                    {
                      pago.fecha
                    }
                  </td>

                  <td>
                    $
                    {
                      pago.monto
                    }
                  </td>

                  <td>
                    {
                      pago.concepto
                    }
                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

      </div>

    </div>

  );

}

export default MiCuenta;