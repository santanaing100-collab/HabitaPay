import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  query,
  where
} from "firebase/firestore";

import app from "./config";

export const db = getFirestore(app);

// ====================================
// RESIDENTES
// ====================================

export const obtenerResidentes = async () => {

  const querySnapshot = await getDocs(
    collection(db, "residentes")
  );

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));

};

export const agregarResidente = async (residente) => {

  await addDoc(
    collection(db, "residentes"),
    residente
  );

};

export const eliminarResidente = async (id) => {

  await deleteDoc(
    doc(db, "residentes", id)
  );

};

export const actualizarResidente = async (
  id,
  datos
) => {

  await updateDoc(
    doc(db, "residentes", id),
    datos
  );

};

// ====================================
// PAGOS
// ====================================

export const obtenerPagos = async () => {

  const querySnapshot = await getDocs(
    collection(db, "pagos")
  );

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));

};

export const agregarPago = async (pago) => {

  await addDoc(
    collection(db, "pagos"),
    pago
  );

};

// ====================================
// ADEUDOS
// ====================================

export const obtenerAdeudos = async () => {

  const querySnapshot = await getDocs(
    collection(db, "adeudos")
  );

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));

};

export const agregarAdeudo = async (adeudo) => {

  await addDoc(
    collection(db, "adeudos"),
    adeudo
  );

};

// ====================================
// INCIDENCIAS
// ====================================

export const obtenerIncidencias = async () => {

  const querySnapshot = await getDocs(
    collection(db, "incidencias")
  );

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));

};

export const agregarIncidencia = async (
  incidencia
) => {

  await addDoc(
    collection(db, "incidencias"),
    incidencia
  );

};

export const eliminarIncidencia = async (
  id
) => {

  await deleteDoc(
    doc(db, "incidencias", id)
  );

};

export const actualizarEstatusIncidencia = async (
  id,
  estatus
) => {

  await updateDoc(
    doc(db, "incidencias", id),
    {
      estatus
    }
  );

};

// ====================================
// DASHBOARD
// ====================================

export const totalResidentes = async () => {

  const querySnapshot = await getDocs(
    collection(db, "residentes")
  );

  return querySnapshot.size;

};

export const totalPagos = async () => {

  const querySnapshot = await getDocs(
    collection(db, "pagos")
  );

  return querySnapshot.size;

};

export const totalAdeudos = async () => {

  const querySnapshot =
    await getDocs(
      collection(db, "adeudos")
    );

  return querySnapshot.docs.filter(
    (doc) =>
      doc.data().estatus !== "Pagado"
  ).length;

};

export const montoTotalPagos = async () => {

  const querySnapshot = await getDocs(
    collection(db, "pagos")
  );

  let total = 0;

  querySnapshot.forEach((doc) => {

    total += Number(
      doc.data().monto
    ) || 0;

  });

  return total;

};

export const montoTotalAdeudos = async () => {

  const querySnapshot = await getDocs(
    collection(db, "adeudos")
  );

  let total = 0;

  querySnapshot.forEach((doc) => {

    total += Number(
      doc.data().monto
    ) || 0;

  });

  return total;

};

export const obtenerPagosRecientes = async () => {

  const querySnapshot = await getDocs(
    collection(db, "pagos")
  );

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));

};

export const totalIncidencias = async () => {

  const querySnapshot = await getDocs(
    collection(db, "incidencias")
  );

  return querySnapshot.size;

};

export const actualizarIncidencia = async (
  id,
  datos
) => {

  await updateDoc(
    doc(db, "incidencias", id),
    datos
  );

};

export const crearAdeudo = async (
  adeudo
) => {

  await addDoc(
    collection(db, "adeudos"),
    adeudo
  );

};

export const marcarAdeudoComoPagado = async (
  residente,
  concepto
) => {

  const consulta = query(
    collection(db, "adeudos"),
    where("residente", "==", residente),
    where("concepto", "==", concepto)
  );

  const resultados =
    await getDocs(consulta);

  resultados.forEach(
    async (documento) => {

      await updateDoc(
        doc(
          db,
          "adeudos",
          documento.id
        ),
        {
          estatus: "Pagado"
        }
      );

    }
  );

};

export const obtenerUsuarioPorCorreo = async (correo) => {

  // Buscar administrador

  const consultaUsuarios = query(
    collection(db, "usuarios"),
    where("correo", "==", correo)
  );

  const resultadoUsuarios =
    await getDocs(consultaUsuarios);

  if (!resultadoUsuarios.empty) {

    return {
      id: resultadoUsuarios.docs[0].id,
      ...resultadoUsuarios.docs[0].data()
    };

  }

  // Buscar socio

  const consultaSocios = query(
    collection(db, "residentes"),
    where("correo", "==", correo)
  );

  const resultadoSocios =
    await getDocs(consultaSocios);

  if (!resultadoSocios.empty) {

    return {
      id: resultadoSocios.docs[0].id,
      ...resultadoSocios.docs[0].data(),
      rol: "socio"
    };

  }

  return null;

};

export const crearComprobante = async (
  comprobante
) => {

  await addDoc(
    collection(
      db,
      "comprobantes"
    ),
    comprobante
  );

};


export const obtenerResidentesActivos =
  async () => {

    const querySnapshot =
      await getDocs(
        collection(
          db,
          "residentes"
        )
      );

    return querySnapshot.docs.map(
      (doc) => ({

        id: doc.id,

        ...doc.data()

      })
    );

};

export const crearGasto = async (
  gasto
) => {

  await addDoc(
    collection(
      db,
      "gastos"
    ),
    gasto
  );

};


export const obtenerComprobantes = async () => {

  const querySnapshot =
    await getDocs(
      collection(
        db,
        "comprobantes"
      )
    );

  return querySnapshot.docs.map(
    (doc) => ({

      id: doc.id,

      ...doc.data()

    })
  );

};

export const aprobarComprobante =
  async (id) => {

    await updateDoc(
      doc(
        db,
        "comprobantes",
        id
      ),
      {
        estatus: "Aprobado"
      }
    );

};