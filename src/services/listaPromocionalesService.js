import createHttpError from "http-errors";
import { conexionBD } from "../config/conexion.js";

export const obtenerListasPromocionalesServicio = async (id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    "SELECT * FROM lista_promocionales WHERE enlace_fk = ?",
    [id]
  );
  conexion.release();

  return resultado
};




export const agregarPromocional = async (objetoContenido) => {
  const conexion = await conexionBD();

  // Verificar si ya existe un registro con los mismos valores
  const [existente] = await conexion.execute(
    "SELECT COUNT(*) as conteo FROM agregados_promocionales WHERE lista_promocional_fk = ? AND respuesta_fk = ?",
    [objetoContenido.lista_promocional_fk, objetoContenido.respuesta_fk]
  );

  if (existente[0].conteo > 0) {
    // Si ya existe, no lo agregamos y devolvemos un mensaje de error
    conexion.release();
    throw createHttpError(400, "Este día ya está asignado.");
  }

  // Si no existe, insertamos el nuevo registro
  const [resultado, campos] = await conexion.execute(
    "INSERT INTO agregados_promocionales (lista_promocional_fk, respuesta_fk) VALUES (?,?)",
    [objetoContenido.lista_promocional_fk, objetoContenido.respuesta_fk]
  );

  conexion.release();

  if (resultado.affectedRows === 0) {
    throw createHttpError(400, "Error en la inserción de datos");
  }

  return resultado;
};


export const obtenerPromocionesAgregados = async (lista_promocional_fk, tipo_fk) => {
  const conexion = await conexionBD();

  const [rows, fields] = await conexion.execute(

    `SELECT  r.archivo, s.tipo_fk, r.titulo
FROM agregados_promocionales ap 
JOIN respuesta r ON ap.respuesta_fk=r.id 
JOIN solicitud s ON r.solicitud_fk=s.id
WHERE ap.lista_promocional_fk= ? and s.tipo_fk=?`,
    [lista_promocional_fk, tipo_fk]
  );
  conexion.release();
  return rows;
}


export const listarPromocionalesServicio = async (lista_promocional_fk) => {
  const conexion = await conexionBD();

  const [rows, fields] = await conexion.execute(

    `SELECT  ap.id, r.titulo, r.archivo, s.tipo_fk
FROM agregados_promocionales ap 
JOIN respuesta r ON ap.respuesta_fk=r.id 
JOIN solicitud s ON r.solicitud_fk=s.id
WHERE ap.lista_promocional_fk= ?`,
    [lista_promocional_fk]
  );
  conexion.release();
  return rows;
}

export const eliminarPromocional = async (id) => {
  const conexion = await conexionBD();
  console.log("El promocional a eliminar es", id);
  try {
    const [result] = await conexion.execute(
      "DELETE FROM agregados_promocionales WHERE id = ?",
      [id]
    );
    console.log(result)
    conexion.release();
    return result.affectedRows; // Devolvemos el número de filas afectadas
  } catch (error) {
    console.error('Error al eliminar el promocional:', error);
    throw error;
  } finally {
    if (conexion) conexion.release();
  }
};

export const cambiarMinutosPromocional = async (id, minutos) => {
  const conexion = await conexionBD();
  console.log("El promocional a actualizar es", id);
  try {
    const [result] = await conexion.execute(
      "UPDATE lista_promocionales SET minutos = ? WHERE id = ?;",
      [minutos, id]
    );
    conexion.release();
    return result.affectedRows; // Devolvemos el número de filas afectadas
  } catch (error) {
    console.error('Error al modificar el promocional:', error);
    throw error;
  } finally {
    if (conexion) conexion.release(); // Aseguramos la liberación de la conexión
  }
}

export const cambiarCancionesPromocional = async (id, canciones) => {
  const conexion = await conexionBD();
  console.log("El promocional a actualizar es", id);
  try {
    const [result] = await conexion.execute(
      "UPDATE lista_promocionales SET canciones = ? WHERE id = ?;",
      [canciones, id]
    );
    conexion.release();
    return result.affectedRows; // Devolvemos el número de filas afectadas
  } catch (error) {
    console.error('Error al modificar el promocional:', error);
    throw error;
  } finally {
    if (conexion) conexion.release(); // Aseguramos la liberación de la conexión
  }
}


export const diasPromocionalServicio = async (archivo, enlace_fk) => {
  const conexion = await conexionBD();
  console.log("Dias promocionales", archivo);


  const [rows, fields] = await conexion.execute(

    `SELECT ap.id, ap.lista_promocional_fk, lp.nombre, lp.enlace_fk 
FROM agregados_promocionales as ap 
JOIN lista_promocionales as lp 
ON ap.lista_promocional_fk = lp.id 
WHERE ap.respuesta_fk= ? and lp.enlace_fk= ?`,
    [archivo,enlace_fk]
  );
  conexion.release();
  return rows;
}
