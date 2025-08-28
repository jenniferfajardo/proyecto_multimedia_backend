import { conexionBD } from "../config/conexion.js";

export const obtenerGenerosServicio = async () =>{
    const conexion = await conexionBD();
    const [generos, campos] = await conexion.query(
      "SELECT * FROM categoria"
    );
    conexion.release();
    return generos;
}


export const obtenerGeneroServicio = async (id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    "SELECT * FROM categoria where id = ?",
    [id]
  );
  conexion.release();
  if (resultado.length > 0) {
    return resultado[0];
  } else {
    return null;
  }
};

export const crearGenero = async (solicitud) => {
  const conexion = await conexionBD();
  const [resultado, campos] = await conexion.execute(
    "INSERT INTO categoria (nombre, estado) VALUES (?,?)",
    [
      solicitud.nombre,
      solicitud.estado,
    ]
  );

  const idGeneroInsertado = resultado.insertId;
  const obtenerGenero = await obtenerGeneroServicio(idGeneroInsertado);

  conexion.release();
  return obtenerGenero;
};


export const eliminarGeneroService = async (id) => {
  const conexion = await conexionBD();
  try {
    const [result] = await conexion.execute(
      "DELETE FROM categoria WHERE id = ?",
      [id]
    );
    conexion.release();
    return result.affectedRows; // Devolvemos el número de filas afectadas
  } catch (error) {
    console.error('Error al eliminar el género:', error);
    throw error;
  } finally {
    if (conexion) conexion.release();
  }
};


export const actualizarGeneroServicio = async (nombre, id) => {
  const conexion = await conexionBD();
  try {
    const [resultado] = await conexion.query(
      "UPDATE categoria SET nombre = ? WHERE id = ?",
      [nombre, id]
    );
    console.log(resultado);
    
    const generoActualizado = await obtenerGeneroServicio(id);
    return generoActualizado;
  } finally {
    conexion.release();
  }
};
