import { useEffect, useState } from "react";

import {
  crearComprobante,
  obtenerAdeudos
} from "../firebase/firestore";

function SubirComprobante() {

  const usuario =
    JSON.parse(
      localStorage.getItem(
        "usuario"
      )
    );

  const [adeudos,
    setAdeudos] =
    useState([]);

  const [adeudosSeleccionados,
    setAdeudosSeleccionados] =
    useState([]);

  const [referencia,
    setReferencia] =
    useState("");

  useEffect(() => {

    cargarAdeudos();

  }, []);

  const cargarAdeudos =
    async () => {

      const todosAdeudos =
        await obtenerAdeudos();

      const pendientes =
        todosAdeudos.filter(
          (a) =>
            a.residente ===
              usuario.nombre &&
            a.estatus !==
              "Pagado"
        );

      setAdeudos(
        pendientes
      );

    };

  const total =
    adeudosSeleccionados.reduce(
      (sum, item) =>
        sum +
        Number(
          item.monto || 0
        ),
      0
    );

  const guardar =
    async () => {

      if (
        adeudosSeleccionados.length === 0
      ) {

        alert(
          "Seleccione al menos un adeudo"
        );

        return;

      }

      await crearComprobante({

        residente:
          usuario.nombre,

        correo:
          usuario.correo,

        conceptos:
          adeudosSeleccionados.map(
            (a) =>
              a.concepto
          ),

        montoTotal:
          total,

        referencia,

        fecha:
          new Date()
            .toISOString(),

        estatus:
          "Pendiente"

      });

      alert(
        "Comprobante enviado correctamente"
      );

      window.location.href =
        "/mi-cuenta";

    };

  return (

    <div className="container mt-4">

      <h2>
        Pago Agrupado
      </h2>

      <div className="card p-3">

        <h5>
          Seleccione los adeudos a pagar
        </h5>

        {
          adeudos.length ===
          0 && (

            <p>
              No tienes adeudos pendientes.
            </p>

          )
        }

        {
          adeudos.map(
            (adeudo) => (

              <div
                key={
                  adeudo.id
                }
                className="form-check mb-2"
              >

                <input
                  type="checkbox"
                  className="form-check-input"
                  id={
                    adeudo.id
                  }
                  onChange={
                    (e) => {

                      if (
                        e.target.checked
                      ) {

                        setAdeudosSeleccionados(
                          (prev) => [
                            ...prev,
                            adeudo
                          ]
                        );

                      } else {

                        setAdeudosSeleccionados(
                          (prev) =>
                            prev.filter(
                              (a) =>
                                a.id !==
                                adeudo.id
                            )
                        );

                      }

                    }
                  }
                />

                <label
                  className="form-check-label"
                  htmlFor={
                    adeudo.id
                  }
                >

                  <strong>
                    {
                      adeudo.concepto
                    }
                  </strong>

                  {" - $"}

                  {
                    adeudo.monto
                  }

                </label>

              </div>

            )
          )
        }

        <hr />

        <h4 className="text-primary">

          Total:
          {" "}
          ${total}

        </h4>

        <input
          className="form-control mb-3"
          placeholder="Referencia bancaria"
          value={
            referencia
          }
          onChange={
            (e) =>
              setReferencia(
                e.target.value
              )
          }
        />

        <button
          className="btn btn-success"
          onClick={
            guardar
          }
        >

          Enviar Comprobante

        </button>

      </div>

    </div>

  );

}

export default SubirComprobante;