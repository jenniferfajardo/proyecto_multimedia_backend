import { conexionBD } from "../config/conexion.js";

export const registrarContenidoMultimedia = async (contenidoMul) => {
  const conexion = await conexionBD();
  
  // Verificar si ya existe un contenido con el mismo nombre
  const [existeContenido] = await conexion.query(
    "SELECT * FROM contenido_multimedia WHERE nombre = ?",
    [contenidoMul.nombre]
  );

  if (existeContenido.length > 0) {
    conexion.release();
    throw new Error("El contenido multimedia ya existe con este nombre.");
  }

  // Si no existe, insertar el nuevo contenido
  const [resultado] = await conexion.execute(
    "INSERT INTO contenido_multimedia(nombre, archivo, categoria_fk, artista_fk, tipo_fk) VALUES (?,?,?,?,?)",
    [
      contenidoMul.nombre,
      contenidoMul.archivo,
      contenidoMul.categoria_fk,
      contenidoMul.artista_fk,
      contenidoMul.tipo_fk,
    ]
  );

  conexion.release();
  return resultado;
};


export const listarContenidoMult = async () => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.execute(
    "SELECT * FROM `contenido_multimedia` ORDER BY nombre;"
  );
  return resultado;
};

export const obtenerContenidoPorId = async (id) => {
  const conexion = await conexionBD();
  try {
    const [resultado] = await conexion.execute(
      "SELECT * FROM contenido_multimedia WHERE id = ?",
      [id]
    );

    if (resultado.length === 0) {
      throw new Error("Contenido multimedia no encontrado.");
    }

    return resultado[0]; // Devuelve el contenido encontrado
  } catch (error) {
    console.error("Error al obtener contenido multimedia por ID:", error);
    throw error;
  } finally {
    if (conexion) conexion.release();
  }
};


export const eliminarContenidoService = async (id) => {
  const conexion = await conexionBD();
  try {
    const [result] = await conexion.execute(
      "DELETE FROM contenido_multimedia WHERE id = ?",
      [id]
    );
    conexion.release();
    return result.affectedRows; // Devolvemos el número de filas afectadas
  } catch (error) {
    console.error('Error al eliminar la canción:', error);
    throw error;
  } finally {
    if (conexion) conexion.release();
  }
};
