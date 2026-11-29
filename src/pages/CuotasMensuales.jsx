import { useEffect, useState } from "react";
import {
  obtenerResidentes,
  agregarAdeudo
} from "../firebase/firestore";

function CuotasMensuales() {

  const [residentes, setResidentes] = useState([]);
  const [seleccionados, setSeleccionados] = useState([]);

  const [modo, setModo] = useState("individual");

  const [concepto, setConcepto] = useState("");
  const [monto, setMonto] = useState("");
  const [fechaLimite, setFechaLimite] = useState("");

  useEffect(() => {
    cargarResidentes();
  }, []);

  const cargarResidentes = async () => {

    const datos = await obtenerResidentes();

    setResidentes(datos);

  };

  const seleccionarTodos = () => {

    if (
      seleccionados.length === residentes.length
    ) {

      setSeleccionados([]);

    } else {

      setSeleccionados(
        residentes.map(
          (r) => r.nombre
        )
      );

    }

  };

  const cambiarSeleccion = (nombre) => {

    if (
      seleccionados.includes(nombre)
    ) {

      setSeleccionados(

        seleccionados.filter(
          (r) => r !== nombre
        )

      );

    } else {

      setSeleccionados([

        ...seleccionados,
        nombre

      ]);

    }

  };

  const importePorSocio =

    seleccionados.length > 0

      ? Number(monto || 0) /
        seleccionados.length

      : 0;

  const generarCuotas = async () => {

    if (
      !concepto ||
      !monto ||
      !fechaLimite
    ) {

      alert(
        "Completa todos los campos"
      );

      return;

    }

    if (
      seleccionados.length === 0
    ) {

      alert(
        "Selecciona al menos un socio"
      );

      return;

    }

    const confirmado =
      window.confirm(

        `Se generarán ${seleccionados.length} cuotas.

Concepto: ${concepto}

${modo === "individual"
  ? `Monto por socio: $${monto}`
  : `Importe total: $${monto}
Importe por socio: $${importePorSocio.toFixed(2)}`
}

¿Deseas continuar?`

      );

    if (!confirmado) {
      return;
    }

    for (const nombre of seleccionados) {

      await agregarAdeudo({

        residente: nombre,

        monto:

          modo === "individual"

            ? Number(monto)

            : Number(
                importePorSocio.toFixed(2)
              ),

        concepto,

        fechaLimite,

        estatus: "Pendiente"

      });

    }

    alert(
      `Se generaron ${seleccionados.length} cuotas correctamente`
    );

    setConcepto("");
    setMonto("");
    setFechaLimite("");
    setSeleccionados([]);

  };

  return (

    <div className="container mt-4">

      <h1>Cuotas Mensuales</h1>

      <div className="card p-4">

        <h4>
          Generar Adeudos
        </h4>

        <input
          className="form-control mb-3"
          placeholder="Concepto"
          value={concepto}
          onChange={(e) =>
            setConcepto(e.target.value)
          }
        />

        <div className="mb-3">

          <div className="form-check">

            <input
              className="form-check-input"
              type="radio"
              checked={modo === "individual"}
              onChange={() =>
                setModo("individual")
              }
            />

            <label className="form-check-label">

              Monto por socio

            </label>

          </div>

          <div className="form-check">

            <input
              className="form-check-input"
              type="radio"
              checked={modo === "prorrateado"}
              onChange={() =>
                setModo("prorrateado")
              }
            />

            <label className="form-check-label">

              Dividir importe total

            </label>

          </div>

        </div>

        <input
          type="number"
          className="form-control mb-3"
          placeholder={
            modo === "individual"
              ? "Monto por socio"
              : "Importe total"
          }
          value={monto}
          onChange={(e) =>
            setMonto(e.target.value)
          }
        />

        <input
          type="date"
          className="form-control mb-3"
          value={fechaLimite}
          onChange={(e) =>
            setFechaLimite(
              e.target.value
            )
          }
        />

        <button
          className="btn btn-secondary mb-3"
          onClick={seleccionarTodos}
        >

          {
            seleccionados.length === residentes.length

              ? "Deseleccionar Todos"

              : "Seleccionar Todos"
          }

        </button>

        <div className="mb-4">

          {residentes.map((residente) => (

            <div
              key={residente.id}
              className="form-check"
            >

              <input
                type="checkbox"
                className="form-check-input"
                checked={
                  seleccionados.includes(
                    residente.nombre
                  )
                }
                onChange={() =>
                  cambiarSeleccion(
                    residente.nombre
                  )
                }
              />

              <label
                className="form-check-label"
              >

                {residente.nombre}

              </label>

            </div>

          ))}

        </div>

        <div className="card bg-light p-3 mb-3">

          <h5>Resumen</h5>

          <p>
            <strong>Concepto:</strong>{" "}
            {concepto || "Sin definir"}
          </p>

          <p>
            <strong>Modo:</strong>{" "}

            {
              modo === "individual"

                ? "Monto por socio"

                : "Dividir importe total"
            }

          </p>

          <p>
            <strong>Monto:</strong>{" "}
            ${monto || 0}
          </p>

          <p>
            <strong>Fecha límite:</strong>{" "}
            {
              fechaLimite ||
              "Sin definir"
            }
          </p>

          <p>
            <strong>Socios seleccionados:</strong>{" "}
            {seleccionados.length}
          </p>

          <ul>

            {seleccionados.map((nombre) => (

              <li key={nombre}>
                {nombre}
              </li>

            ))}

          </ul>

          {

            modo === "prorrateado" && (

              <p>

                <strong>

                  Importe por socio:

                </strong>

                {" $"}

                {importePorSocio.toFixed(2)}

              </p>

            )

          }

          <h5>

            Total a generar:

            {" $"}

            {
              modo === "individual"

                ? Number(monto || 0) *
                  seleccionados.length

                : Number(monto || 0)
            }

          </h5>

        </div>

        <button
          className="btn btn-info"
          onClick={generarCuotas}
        >
          Generar Cuotas
        </button>

      </div>

    </div>

  );

}

export default CuotasMensuales;