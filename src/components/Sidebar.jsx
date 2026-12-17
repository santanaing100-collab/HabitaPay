import { useState } from "react";

function Sidebar() {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarSesion = () => {
    localStorage.removeItem("usuario");
    window.location.href = "/";
  };

  const opciones = [
    { nombre: "Dashboard", icono: "📊", ruta: "/dashboard" },
    { nombre: "Socios", icono: "👥", ruta: "/socios" },
    { nombre: "Adeudos", icono: "💰", ruta: "/adeudos" },
    { nombre: "Pagos", icono: "💳", ruta: "/pagos" },
    { nombre: "Comprobantes", icono: "📄", ruta: "/comprobantes" },
    { nombre: "Gastos", icono: "🏗️", ruta: "/distribucion-gastos" },
    { nombre: "Incidencias", icono: "⚠️", ruta: "/incidencias" },
    { nombre: "Estado de Cuenta", icono: "📑", ruta: "/estado-cuenta" },
    { nombre: "Informe Mensual",icono: "📊", ruta: "/informe-mensual"
},
  ];

  const rutaActual = window.location.pathname;

  return (
    <>
      <style>
        {`
          .habita-sidebar {
            width: 250px;
            min-width: 250px;
            height: 100vh;
            position: sticky;
            top: 0;
            overflow-y: auto;
            background: #212529;
            color: white;
            padding: 18px 12px;
            flex-shrink: 0;
          }

          .habita-sidebar h3 {
            font-size: 20px;
            line-height: 1.4;
          }

          .habita-menu {
            display: flex;
            flex-direction: column;
            gap: 8px;
          }

          .habita-link {
            display: block;
            padding: 10px 12px;
            border: 1px solid #adb5bd;
            border-radius: 6px;
            color: white;
            text-decoration: none;
            font-size: 14px;
            transition: background 0.2s;
          }

          .habita-link:hover {
            background: #495057;
            color: white;
          }

          .habita-link.activo {
            background: #0d6efd;
            border-color: #0d6efd;
            color: white;
          }

          .habita-toggle {
            display: none;
          }

          @media (max-width: 767px) {
            .habita-sidebar {
              width: 100%;
              min-width: 0;
              height: auto;
              position: relative;
              overflow: visible;
            }

            .habita-encabezado {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 12px;
            }

            .habita-sidebar h3 {
              font-size: 17px;
              margin-bottom: 0 !important;
            }

            .habita-toggle {
              display: block;
              flex-shrink: 0;
            }

            .habita-menu {
              display: none;
              margin-top: 15px;
            }

            .habita-menu.abierto {
              display: flex;
            }
          }
        `}
      </style>

      <aside className="habita-sidebar">

        <div className="habita-encabezado mb-4">

          <h3 className="mb-0">
            🏢 Vecinos Ferrocarriles Nacionales 830
          </h3>

          <button
            type="button"
            className="btn btn-outline-light habita-toggle"
            onClick={() => setMenuAbierto(!menuAbierto)}
            aria-expanded={menuAbierto}
            aria-controls="habita-menu"
          >
            ☰ Menú
          </button>

        </div>

        <nav
          id="habita-menu"
          className={`habita-menu ${menuAbierto ? "abierto" : ""
            }`}
          aria-label="Navegación principal"
        >

          {opciones.map((opcion) => (

            <a
              key={opcion.ruta}
              href={opcion.ruta}
              className={`habita-link ${rutaActual === opcion.ruta ? "activo" : ""
                }`}
              onClick={() => setMenuAbierto(false)}
            >
              {opcion.icono} {opcion.nombre}
            </a>

          ))}

          <button
            type="button"
            className="btn btn-danger mt-3 w-100"
            onClick={cerrarSesion}
          >
            🚪 Cerrar sesión
          </button>


        </nav>


      </aside>
    </>
  );
}

export default Sidebar;