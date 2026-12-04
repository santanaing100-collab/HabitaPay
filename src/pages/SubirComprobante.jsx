import { useState } from "react";

import {
  crearComprobante
} from "../firebase/firestore";

function SubirComprobante() {

  const usuario =
    JSON.parse(
      localStorage.getItem(
        "usuario"
      )
    );

  const [concepto,
    setConcepto] =
    useState("");

  const [referencia,
    setReferencia] =
    useState("");

  const [monto,
    setMonto] =
    useState("");

  const guardar =
    async () => {

      await crearComprobante({

        residente:
          usuario.nombre,

        correo:
          usuario.correo,

        concepto,

        monto,

        referencia,

        fecha:
          new Date()
            .toISOString(),

        estatus:
          "Pendiente"

      });

      alert(
        "Comprobante enviado"
      );

    };

  return (

    <div className="container mt-4">

      <h2>
        Subir Comprobante
      </h2>

      <input
        className="form-control mb-3"
        placeholder="Concepto"
        value={concepto}
        onChange={(e) =>
          setConcepto(
            e.target.value
          )
        }
      />

      <input
        className="form-control mb-3"
        placeholder="Monto"
        value={monto}
        onChange={(e) =>
          setMonto(
            e.target.value
          )
        }
      />

      <input
        className="form-control mb-3"
        placeholder="Referencia bancaria"
        value={referencia}
        onChange={(e) =>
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
        Enviar
      </button>

    </div>

  );

}

export default SubirComprobante;