import {
  useEffect,
  useState
} from "react";

import {
  crearGasto,
  crearAdeudo,
  obtenerResidentesActivos
} from "../firebase/firestore";

function DistribucionGastos() {

  const [nombre,
    setNombre] =
    useState("");


  const [fechaLimite,
    setFechaLimite] =
    useState(
      new Date(
        Date.now() +
        30 * 24 * 60 * 60 * 1000
      )
        .toISOString()
        .split("T")[0]
    );

  const [residentes,
    setResidentes] =
    useState([]);

  const [conceptos,
    setConceptos] =
    useState([
      {
        descripcion: "",
        monto: ""
      }
    ]);

  const [modo,
    setModo] =
    useState("todos");

  const [seleccionados,
    setSeleccionados] =
    useState([]);

  useEffect(() => {

    cargarResidentes();

  }, []);

  const cargarResidentes =
    async () => {

      const datos =
        await obtenerResidentesActivos();

      setResidentes(
        datos
      );

    };

  const agregarConcepto =
    () => {

      setConceptos([
        ...conceptos,
        {
          descripcion: "",
          monto: ""
        }
      ]);

    };

  const actualizarConcepto =
    (
      index,
      campo,
      valor
    ) => {

      const copia =
        [...conceptos];

      copia[index][campo] =
        valor;

      setConceptos(
        copia
      );

    };

  const total =
    conceptos.reduce(
      (sum, item) =>
        sum +
        Number(
          item.monto || 0
        ),
      0
    );

  const cantidadSocios =
    modo === "todos"
      ? residentes.length
      : seleccionados.length;

  const cuotaIndividual =
    cantidadSocios > 0
      ? total / cantidadSocios
      : 0;

  const generar =
    async () => {

      const sociosObjetivo =
        modo === "todos"
          ? residentes
          : residentes.filter(
            (r) =>
              seleccionados.includes(
                r.id
              )
          );

      if (
        sociosObjetivo.length ===
        0
      ) {

        alert(
          "Seleccione socios"
        );

        return;

      }

      if (!fechaLimite) {

        alert(
          "Seleccione una fecha límite"
        );

        return;

      }

      if (total <= 0) {

        alert(
          "Ingrese al menos un concepto con monto"
        );

        return;

      }


      const cuotaPorSocio =
        total /
        sociosObjetivo.length;

      await crearGasto({

        nombre,

        conceptos,

        total,

        socios:
          sociosObjetivo.length,

        cuotaIndividual:
          cuotaPorSocio,

        fecha:
          new Date()
            .toISOString()

      });

      for (
        const socio
        of sociosObjetivo
      ) {

        await crearAdeudo({

          residente:
            socio.nombre,

          concepto:
            nombre,

          detalle:
            conceptos,

          monto:
            cuotaPorSocio.toFixed(
              2
            ),

          fechaLimite:
            fechaLimite,

          estatus:
            "Pendiente"

        });

      }

      alert(
        "Adeudos generados correctamente"
      );

      window.location.href =
        "/adeudos";

    };

  return (

    <div className="container mt-4">

      <h2>
        Distribución de Gastos
      </h2>

      <div className="card p-4">

        <input
          className="form-control mb-3"
          placeholder="Nombre del gasto"
          value={nombre}
          onChange={(e) =>
            setNombre(
              e.target.value
            )
          }
        />

        <h5>
          Conceptos
        </h5>

        {
          conceptos.map(
            (
              item,
              index
            ) => (

              <div
                key={index}
                className="row mb-2"
              >

                <div className="col-md-8">

                  <input
                    className="form-control"
                    placeholder="Descripción"
                    value={
                      item.descripcion
                    }
                    onChange={(e) =>
                      actualizarConcepto(
                        index,
                        "descripcion",
                        e.target.value
                      )
                    }
                  />

                </div>

                <div className="col-md-4">

                  <input
                    type="number"
                    className="form-control"
                    placeholder="Monto"
                    value={
                      item.monto
                    }
                    onChange={(e) =>
                      actualizarConcepto(
                        index,
                        "monto",
                        e.target.value
                      )
                    }
                  />

                </div>

              </div>

            )
          )
        }

        <button
          className="btn btn-outline-primary mb-3"
          onClick={
            agregarConcepto
          }
        >
          + Agregar concepto
        </button>

        <h4>
          Total: ${total}
        </h4>

        <h5 className="text-primary">

          Socios:
          {" "}
          {cantidadSocios}

        </h5>

        <h5 className="text-success">

          Cuota por socio:
          {" "}
          ${cuotaIndividual.toFixed(2)}

        </h5>

        <label className="form-label mt-3">
          Fecha límite de pago
        </label>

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

        <hr />

        <h5>
          Aplicar a
        </h5>

        <div className="form-check">

          <input
            type="radio"
            checked={
              modo ===
              "todos"
            }
            onChange={() =>
              setModo(
                "todos"
              )
            }
          />

          {" "}
          Todos los socios

        </div>

        <div className="form-check">

          <input
            type="radio"
            checked={
              modo ===
              "seleccion"
            }
            onChange={() =>
              setModo(
                "seleccion"
              )
            }
          />

          {" "}
          Socios seleccionados

        </div>

        {
          modo ===
          "seleccion" && (

            <div className="mt-3">

              {
                residentes.map(
                  (
                    socio
                  ) => (

                    <div
                      key={
                        socio.id
                      }
                    >

                      <input
                        type="checkbox"
                        onChange={
                          (e) => {

                            if (
                              e.target
                                .checked
                            ) {

                              setSeleccionados(
                                prev =>
                                  [
                                    ...prev,
                                    socio.id
                                  ]
                              );

                            } else {

                              setSeleccionados(
                                prev =>
                                  prev.filter(
                                    id =>
                                      id !== socio.id
                                  )
                              );

                            }

                          }
                        }
                      />

                      {" "}

                      {
                        socio.nombre
                      }

                    </div>

                  )
                )
              }

            </div>

          )
        }

        <button
          className="btn btn-success mt-4"
          onClick={
            generar
          }
        >
          Generar Adeudos
        </button>

      </div>

    </div>

  );

}

export default
  DistribucionGastos;