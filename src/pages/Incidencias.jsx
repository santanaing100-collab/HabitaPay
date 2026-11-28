import { useEffect, useState } from "react";

import {
  agregarIncidencia,
  obtenerIncidencias,
  eliminarIncidencia,
  actualizarEstatusIncidencia,
  actualizarIncidencia
} from "../firebase/firestore";

function Incidencias() {

  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [incidenciaEditar, setIncidenciaEditar] = useState(null);
  const [incidencias, setIncidencias] = useState([]);

  useEffect(() => {
    cargarIncidencias();
  }, []);

  const cargarIncidencias = async () => {

    const datos = await obtenerIncidencias();

    console.log(datos);

    setIncidencias(datos);

  };

  const guardarIncidencia = async () => {

    if (!titulo.trim() || !descripcion.trim()) {
      alert("Completa todos los campos");
      return;
    }

    if (incidenciaEditar) {

      await actualizarIncidencia(
        incidenciaEditar.id,
        {
          titulo,
          descripcion
        }
      );

      setIncidenciaEditar(null);

    } else {

      await agregarIncidencia({
        titulo,
        descripcion,
        fecha: new Date().toLocaleDateString(),
        estatus: "Pendiente"
      });

    }

    await cargarIncidencias();

    setTitulo("");
    setDescripcion("");

  };

  const editarIncidencia = (incidencia) => {

    setTitulo(
      incidencia.titulo
    );

    setDescripcion(
      incidencia.descripcion
    );

    setIncidenciaEditar(
      incidencia
    );

  };

  const borrarIncidencia = async (id) => {

    if (!window.confirm("¿Eliminar incidencia?")) {
      return;
    }

    await eliminarIncidencia(id);

    await cargarIncidencias();

  };

  const cambiarEstatus = async (
    id,
    nuevoEstatus
  ) => {

    await actualizarEstatusIncidencia(
      id,
      nuevoEstatus
    );

    await cargarIncidencias();

  };

  return (

    <div className="container mt-4">

      <h1>Incidencias</h1>

      <div className="card p-4 mb-4">

        <h4>Registrar Incidencia</h4>

        <input
          className="form-control mb-3"
          placeholder="Título"
          value={titulo}
          onChange={(e) =>
            setTitulo(e.target.value)
          }
        />

        <textarea
          className="form-control mb-3"
          rows="4"
          placeholder="Descripción"
          value={descripcion}
          onChange={(e) =>
            setDescripcion(e.target.value)
          }
        />

        <button
          className="btn btn-warning"
          onClick={guardarIncidencia}
        >
          Registrar Incidencia
        </button>

      </div>

      <table className="table table-striped">

        <thead>

          <tr>
            <th>Título</th>
            <th>Descripción</th>
            <th>Fecha</th>
            <th>Estatus</th>
            <th>Acciones</th>
          </tr>

        </thead>

        <tbody>

          {incidencias.map((incidencia) => (

            <tr key={incidencia.id}>

              <td>{incidencia.titulo}</td>

              <td>{incidencia.descripcion}</td>

              <td>{incidencia.fecha}</td>

              <td>

                <select
                  className={
                    incidencia.estatus === "Pendiente"
                      ? "form-select form-select-sm border-danger"
                      : incidencia.estatus === "En proceso"
                        ? "form-select form-select-sm border-warning"
                        : "form-select form-select-sm border-success"
                  }
                  value={incidencia.estatus}
                  onChange={(e) =>
                    cambiarEstatus(
                      incidencia.id,
                      e.target.value
                    )
                  }
                >

                  <option value="Pendiente">
                    🔴 Pendiente
                  </option>

                  <option value="En proceso">
                    🟡 En proceso
                  </option>

                  <option value="Resuelta">
                    🟢 Resuelta
                  </option>

                </select>

              </td>

              <td>

                <button
                  className="btn btn-warning btn-sm me-2"
                  onClick={() =>
                    editarIncidencia(
                      incidencia
                    )
                  }
                >
                  ✏️
                </button>

                <button
                  className="btn btn-danger btn-sm"
                  onClick={() =>
                    borrarIncidencia(
                      incidencia.id
                    )
                  }
                >
                  🗑️
                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}

export default Incidencias;