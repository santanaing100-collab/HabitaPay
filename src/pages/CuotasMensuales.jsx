import { useState } from "react";

import {
  obtenerResidentes,
  agregarAdeudo
} from "../firebase/firestore";

function CuotasMensuales() {

  const [monto, setMonto] = useState("");

  const generarCuotas = async () => {

    if (!monto) {
      alert("Ingresa un monto");
      return;
    }

    const residentes =
      await obtenerResidentes();

    const hoy = new Date();

    const mes = hoy.toLocaleString(
      "es-MX",
      {
        month: "long"
      }
    );

    const anio = hoy.getFullYear();

    for (const residente of residentes) {

      await agregarAdeudo({

        residente: residente.nombre,

        monto: Number(monto),

        concepto: `Cuota ${mes} ${anio}`,

        fechaLimite:
          new Date().toLocaleDateString(),

        estatus: "Pendiente"

      });

    }

    alert(
      `Se generaron cuotas para ${residentes.length} residentes`
    );

    setMonto("");

  };

  return (

    <div className="container mt-4">

      <h1>Cuotas Mensuales</h1>

      <div className="card p-4">

        <h4>
          Generar Adeudos Automáticos
        </h4>

        <input
          className="form-control mb-3"
          placeholder="Monto mensual"
          value={monto}
          onChange={(e) =>
            setMonto(e.target.value)
          }
        />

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