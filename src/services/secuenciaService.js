import createHttpError from "http-errors";
import { conexionBD } from "../config/conexion.js";

// Crear nueva secuencia
export const crearSecuenciaServicio = async ({ nombre, usuario_fk }) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.execute(
    "INSERT INTO secuencias (nombre, usuario_fk) VALUES (?, ?)",
    [nombre, usuario_fk]
  );
  conexion.release();

  if (resultado.affectedRows === 0) {
    throw createHttpError(400, "Error al crear la secuencia.");
  }

  return { id: resultado.insertId, nombre, usuario_fk };
};

// Obtener todas las secuencias
export const obtenerSecuenciasServicio = async () => {
  const conexion = await conexionBD();
  const [secuencias] = await conexion.query(`
    SELECT 
      s.id, 
      s.nombre, 
      s.usuario_fk,
      COUNT(si.id) AS num_items
    FROM secuencias s
    LEFT JOIN secuencia_items si ON s.id = si.secuencia_id
    GROUP BY s.id, s.nombre, s.usuario_fk
  `);
  conexion.release();
  return secuencias;
};

// Añadir item a una secuencia
export const añadirItemSecuenciaServicio = async (
  secuenciaId,
  recursoId,
  recursoTipo,
  orden
) => {
  if (!secuenciaId || !recursoId || !recursoTipo) {
    throw new Error("Faltan parámetros obligatorios para añadir el item.");
  }

  const conexion = await conexionBD();

  // Si no se pasa orden, asignar siguiente orden disponible
  
  const [resultado] = await conexion.execute(
    `INSERT INTO secuencia_items (secuencia_id, recurso_id, recurso_tipo, orden) VALUES (?, ?, ?, ?)`,
    [secuenciaId, recursoId, recursoTipo, orden]
  );

  conexion.release();

  if (resultado.affectedRows === 0) {
    throw new Error("Error al añadir item a la secuencia.");
  }

  return {
    secuenciaId,
    recursoId,
    recursoTipo,
    orden: orden,
    id: resultado.insertId,
  };
};

// Obtener items de una secuencia
export const obtenerItemsSecuenciaServicio = async (secuencia_id) => {
  const conexion = await conexionBD();

  const [items] = await conexion.execute(
    `SELECT 
      si.id, 
      si.secuencia_id, 
      si.recurso_id, 
      si.recurso_tipo, 
      si.orden 
    FROM secuencia_items si
    WHERE si.secuencia_id = ?
    ORDER BY si.orden ASC`,
    [secuencia_id]
  );

  conexion.release();
  return items;
};

// Eliminar item de una secuencia
export const eliminarItemSecuenciaServicio = async (item_id) => {
  const conexion = await conexionBD();

  console.log("Item a borrar ", item_id)

  const [resultado] = await conexion.execute(
    `DELETE FROM secuencia_items WHERE id = ?`,
    [item_id]
  );

  conexion.release();
  return resultado.affectedRows;
};

// Obtener secuencias por usuario
export const obtenerSecuenciasUsuarioServicio = async (usuario_fk) => {
  const conexion = await conexionBD();

  const [secuencias] = await conexion.execute(
    `SELECT * FROM secuencias WHERE usuario_fk = ?`,
    [usuario_fk]
  );

  conexion.release();
  return secuencias;
};

// Eliminar secuencia por ID
export const eliminarSecuenciaServicio = async (id) => {
  const conexion = await conexionBD();

  // Primero, eliminar items relacionados para evitar restricciones de clave foránea
  await conexion.execute(`DELETE FROM secuencia_items WHERE secuencia_id = ?`, [
    id,
  ]);

  // Ahora eliminar la secuencia
  const [resultado] = await conexion.execute(
    `DELETE FROM secuencias WHERE id = ?`,
    [id]
  );

  conexion.release();

  if (resultado.affectedRows === 0) {
    throw createHttpError(404, "Secuencia no encontrada o ya eliminada.");
  }

  return resultado.affectedRows;
};

// Actualizar secuencia (por ejemplo, solo el nombre)
export const actualizarSecuenciaServicio = async (id, { nombre }) => {
  const conexion = await conexionBD();

  const [resultado] = await conexion.execute(
    `UPDATE secuencias SET nombre = ? WHERE id = ?`,
    [nombre, id]
  );

  conexion.release();

  if (resultado.affectedRows === 0) {
    throw createHttpError(404, "Secuencia no encontrada para actualizar.");
  }

  return resultado;
};

// Obtener secuencia por ID (incluyendo sus items)
export const obtenerSecuenciaPorIdServicio = async (id) => {
  const conexion = await conexionBD();

  // Obtener la secuencia
  const [secuencias] = await conexion.execute(
    `SELECT * FROM secuencias WHERE id = ?`,
    [id]
  );

  if (secuencias.length === 0) {
    conexion.release();
    throw createHttpError(404, "Secuencia no encontrada.");
  }

  // Obtener items asociados
  const [items] = await conexion.execute(
    `SELECT * FROM secuencia_items WHERE secuencia_id = ? ORDER BY orden ASC`,
    [id]
  );

  conexion.release();

  return {
    ...secuencias[0],
    items,
  };
};

// Reemplazar todos los items de una secuencia
export const reemplazarItemsSecuenciaServicio = async (secuenciaId, items) => {
  const conexion = await conexionBD();

  try {
    await conexion.beginTransaction();

    // Borrar todos los items existentes
    await conexion.execute(
      `DELETE FROM secuencia_items WHERE secuencia_id = ?`,
      [secuenciaId]
    );

    // Insertar los items nuevos
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      await conexion.execute(
        `INSERT INTO secuencia_items (secuencia_id, recurso_id, recurso_tipo, orden) VALUES (?, ?, ?, ?)`,
        [secuenciaId, item.id, item.tipo, i + 1]
      );
    }

    await conexion.commit();
    conexion.release();

    return { success: true, totalItems: items.length };
  } catch (err) {
    await conexion.rollback();
    conexion.release();
    throw err;
  }
};

