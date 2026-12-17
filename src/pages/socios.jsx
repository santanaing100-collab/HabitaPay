import { useEffect, useState } from "react";

import {
  obtenerResidentes,
  eliminarResidente
} from "../firebase/firestore";

import FormularioResidente from "../components/FormularioResidente";

function Socios() {

  // =====================================
  // ESTADOS
  // =====================================

  const [residentes, setResidentes] = useState([]);

  const [residenteEditar, setResidenteEditar] = useState(null);

  const [busqueda, setBusqueda] = useState("");

  const [cargando, setCargando] = useState(true);

  const [error, setError] = useState("");

  // =====================================
  // CARGAR RESIDENTES
  // =====================================

  const cargarResidentes = async () => {

    try {

      setError("");

      const datos = await obtenerResidentes();

      setResidentes(
        Array.isArray(datos) ? datos : []
      );

    } catch (error) {

      console.error(
        "Error al cargar residentes:",
        error
      );

      setError(
        "No se pudieron cargar los residentes."
      );

    } finally {

      setCargando(false);

    }

  };

  useEffect(() => {

    cargarResidentes();

  }, []);

  // =====================================
  // ELIMINAR RESIDENTE
  // =====================================

  const borrarResidente = async (id) => {

    if (
      !window.confirm(
        "¿Estás seguro de eliminar este residente?"
      )
    ) {
      return;
    }

    try {

      setError("");

      await eliminarResidente(id);

      if (residenteEditar?.id === id) {

        setResidenteEditar(null);

      }

      await cargarResidentes();

    } catch (error) {

      console.error(
        "Error al eliminar residente:",
        error
      );

      setError(
        "No se pudo eliminar el residente."
      );

    }

  };

  // =====================================
  // EDITAR RESIDENTE
  // =====================================

  const editarResidente = (residente) => {

    setResidenteEditar(residente);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  };

  // =====================================
  // CANCELAR EDICIÓN
  // =====================================

  const cancelarEdicion = () => {

    setResidenteEditar(null);

  };

  // =====================================
  // FILTRAR RESIDENTES
  // =====================================

  const residentesFiltrados = residentes.filter(
    (residente) => {

      const texto = busqueda
        .trim()
        .toLowerCase();

      const nombre = String(
        residente.nombre || ""
      ).toLowerCase();

      const departamento = String(
        residente.departamento || ""
      ).toLowerCase();

      return (
        nombre.includes(texto) ||
        departamento.includes(texto)
      );

    }
  );

  // =====================================
  // COLOR DEL ESTATUS
  // =====================================

  const obtenerColorEstatus = (estatus) => {

    const estado = String(
      estatus || ""
    ).toLowerCase();

    if (estado === "activo") {
      return "success";
    }

    if (estado === "inactivo") {
      return "secondary";
    }

    if (estado === "moroso") {
      return "danger";
    }

    return "warning";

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
          👥 Gestión de Residentes
        </h1>

        <p className="text-muted">
          Administración de socios de
          Ferrocarriles Nacionales 830
        </p>

      </div>

      {/* =====================================
          RESUMEN
      ===================================== */}

      <div className="row mb-4">

        <div className="col-12 col-md-4">

          <div className="card bg-primary text-white shadow border-0">

            <div className="card-body">

              <h6>
                👥 Residentes registrados
              </h6>

              <h2 className="mb-0">
                {residentes.length}
              </h2>

            </div>

          </div>

        </div>

      </div>

      {/* =====================================
          FORMULARIO DE RESIDENTES
      ===================================== */}

      <div className="card shadow-sm border-0 mb-4">

        <div className="card-body">

          <h4 className="mb-3">

            {residenteEditar
              ? "✏️ Editar Residente"
              : "➕ Registrar Residente"}

          </h4>

          {residenteEditar && (

            <div className="alert alert-warning">

              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">

                <div>

                  Editando:{" "}

                  <strong>
                    {residenteEditar.nombre}
                  </strong>

                </div>

                <button
                  type="button"
                  className="btn btn-outline-dark btn-sm"
                  onClick={cancelarEdicion}
                >
                  Cancelar edición
                </button>

              </div>

            </div>

          )}

          <FormularioResidente
            actualizar={cargarResidentes}
            residenteEditar={residenteEditar}
          />

        </div>

      </div>

      {/* =====================================
          BUSCADOR
      ===================================== */}

      <div className="card shadow-sm border-0 mb-4">

        <div className="card-body">

          <h5 className="mb-3">
            🔎 Buscar Residente
          </h5>

          <input
            type="search"
            className="form-control"
            placeholder="Buscar por nombre o departamento..."
            aria-label="Buscar residentes"
            value={busqueda}
            onChange={(e) =>
              setBusqueda(e.target.value)
            }
          />

          <small className="text-muted d-block mt-2">

            Mostrando {residentesFiltrados.length} de{" "}
            {residentes.length} residentes

          </small>

        </div>

      </div>

      {/* =====================================
          MENSAJES
      ===================================== */}

      {error && (

        <div className="alert alert-danger">
          {error}
        </div>

      )}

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
            Cargando residentes...
          </p>

        </div>

      )}

      {!cargando &&
        residentesFiltrados.length === 0 && (

          <div className="alert alert-info">

            No se encontraron residentes.

          </div>

        )}

      {/* =====================================
          TABLA PARA ORDENADORES
      ===================================== */}

      {!cargando &&
        residentesFiltrados.length > 0 && (

          <div className="d-none d-md-block">

            <div className="card shadow-sm border-0">

              <div className="card-body">

                <h4 className="mb-3">
                  📋 Lista de Residentes
                </h4>

                <div className="table-responsive">

                  <table className="table table-striped table-hover align-middle">

                    <thead className="table-dark">

                      <tr>

                        <th>Nombre</th>

                        <th>Departamento</th>

                        <th>Teléfono</th>

                        <th>Correo</th>

                        <th>Estatus</th>

                        <th>Acciones</th>

                      </tr>

                    </thead>

                    <tbody>

                      {residentesFiltrados.map(
                        (residente) => (

                          <tr key={residente.id}>

                            <td className="fw-bold">

                              {residente.nombre}

                            </td>

                            <td>

                              {residente.departamento || "-"}

                            </td>

                            <td>

                              {residente.telefono || "-"}

                            </td>

                            <td>

                              {residente.correo || "-"}

                            </td>

                            <td>

                              <span
                                className={`badge bg-${obtenerColorEstatus(
                                  residente.estatus
                                )}`}
                              >

                                {residente.estatus || "Sin estatus"}

                              </span>

                            </td>

                            <td>

                              <div className="d-flex gap-2">

                                <button
                                  type="button"
                                  className="btn btn-warning btn-sm"
                                  title="Editar residente"
                                  aria-label={`Editar ${residente.nombre}`}
                                  onClick={() =>
                                    editarResidente(residente)
                                  }
                                >
                                  ✏️
                                </button>

                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  title="Eliminar residente"
                                  aria-label={`Eliminar ${residente.nombre}`}
                                  onClick={() =>
                                    borrarResidente(residente.id)
                                  }
                                >
                                  🗑️
                                </button>

                              </div>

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
        residentesFiltrados.length > 0 && (

          <div className="d-md-none">

            <h4 className="mb-3">
              📋 Lista de Residentes
            </h4>

            <div className="row">

              {residentesFiltrados.map(
                (residente) => (

                  <div
                    className="col-12 mb-3"
                    key={residente.id}
                  >

                    <div className="card shadow-sm border-0">

                      <div className="card-body">

                        {/* NOMBRE */}

                        <h5 className="fw-bold text-primary mb-3">

                          👤 {residente.nombre}

                        </h5>

                        <hr />

                        {/* DEPARTAMENTO */}

                        <p className="mb-2">

                          <strong>
                            🏠 Departamento:
                          </strong>

                          <br />

                          {residente.departamento || "-"}

                        </p>

                        {/* TELÉFONO */}

                        <p className="mb-2">

                          <strong>
                            📱 Teléfono:
                          </strong>

                          <br />

                          {residente.telefono || "-"}

                        </p>

                        {/* CORREO */}

                        <p
                          className="mb-2"
                          style={{
                            overflowWrap: "anywhere"
                          }}
                        >

                          <strong>
                            ✉️ Correo:
                          </strong>

                          <br />

                          {residente.correo || "-"}

                        </p>

                        {/* ESTATUS */}

                        <p className="mb-3">

                          <strong>
                            📊 Estatus:
                          </strong>

                          <br />

                          <span
                            className={`badge mt-1 bg-${obtenerColorEstatus(
                              residente.estatus
                            )}`}
                          >

                            {residente.estatus || "Sin estatus"}

                          </span>

                        </p>

                        {/* BOTONES */}

                        <div className="d-grid gap-2">

                          <button
                            type="button"
                            className="btn btn-warning"
                            onClick={() =>
                              editarResidente(residente)
                            }
                          >
                            ✏️ Editar Residente
                          </button>

                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() =>
                              borrarResidente(residente.id)
                            }
                          >
                            🗑️ Eliminar Residente
                          </button>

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

export default Socios;