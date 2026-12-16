import { useEffect, useState } from "react";

import {
  obtenerComprobantes,
  aprobarComprobante,
  marcarAdeudoComoPagado
} from "../firebase/firestore";

function Comprobantes() {

  const [comprobantes,
    setComprobantes] =
    useState([]);

  useEffect(() => {

    cargar();

  }, []);

  const cargar = async () => {

    const datos =
      await obtenerComprobantes();

    setComprobantes(
      datos
    );

  };

  const aprobar = async (
    comprobante
  ) => {

    await aprobarComprobante(
      comprobante.id
    );

    await marcarAdeudoComoPagado(
      comprobante.residente,
      comprobante.concepto
    );

    await cargar();

  };

  return (

    <div className="container mt-4">

      <h2>
        Comprobantes Recibidos
      </h2>

      <div className="card p-3">

        <table className="table">

          <thead>

            <tr>

              <th>Socio</th>

              <th>Concepto</th>

              <th>Monto</th>

              <th>Referencia</th>

              <th>Estatus</th>

              <th>Acciones</th>

            </tr>

          </thead>

          <tbody>

            {comprobantes.map(
              (item) => (

                <tr key={item.id}>

                  <td>
                    {item.residente}
                  </td>

                  {
                    item.conceptos
                      ? item.conceptos.join(", ")
                      : item.concepto
                  }

                  ${
                    item.montoTotal ||
                    item.monto
                  }

                  <td>
                    {item.referencia}
                  </td>

                  <td>

                    <span
                      className={
                        item.estatus ===
                          "Pendiente"
                          ? "badge bg-warning text-dark"
                          : "badge bg-success"
                      }
                    >
                      {item.estatus}
                    </span>

                  </td>

                  <td>

                    {
                      item.estatus ===
                      "Pendiente" && (

                        <button
                          className="btn btn-success btn-sm"
                          onClick={() =>
                            aprobar(item)
                          }
                        >

                          Aprobar

                        </button>

                      )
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

export default Comprobantes;