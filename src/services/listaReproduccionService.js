import createHttpError from "http-errors";
import { conexionBD } from "../config/conexion.js";

export const obtenerListasReproduccionServicio = async () => {
  const conexion = await conexionBD();
  const [listas, campos] = await conexion.query(
    `SELECT 
  lr.id,
  lr.nombre, 
  lr.usuario_fk, 
  lr.descripcion, 
  COUNT(lc.lista_reproduccion_fk) AS num_canciones
FROM 
  lista_reproduccion lr
LEFT JOIN 
  lista_contenido lc 
ON 
  lc.lista_reproduccion_fk = lr.id
WHERE 
  lr.id <> 1  -- Excluir lr.id = 1
GROUP BY 
  lr.id,
  lr.nombre, 
  lr.usuario_fk, 
  lr.descripcion`
  );
  conexion.release();
  return listas;
};

export const crearListaReproduccionServicio = async (listaReproduccion) => {
  const conexion = await conexionBD();
  const [resultado, campos] = await conexion.execute(
    "INSERT INTO lista_reproduccion (nombre, usuario_fk, descripcion,enlace_fk) VALUES (?,?,?,?)",
    [listaReproduccion.nombre, listaReproduccion.usuario_fk, listaReproduccion.descripcion, listaReproduccion.paquete_fk]
  );
  conexion.release();
  if (resultado.affectedRows === 0) {
    throw createHttpError(400, "Error en la inserción de datos");
  }
  return { id: resultado.insertId, ...listaReproduccion };
};


export const crearListaRecursosServicio = async (data) => {
  const conexion = await conexionBD();
  const [resultado, campos] = await conexion.execute(
    "INSERT INTO lista_recursos (nombre, usuario_fk) VALUES (?,?)",
    [data.nombre, data.usuariofk]
  );
  conexion.release();
  if (resultado.affectedRows === 0) {
    throw createHttpError(400, "Error en la inserción de datos");
  }
  return { id: resultado.insertId, ...data };
};



export const añadirContenidoMultimedia = async (objetoContenido) => {

  const conexion = await conexionBD();
  const [resultado, campos] = await conexion.execute(
    "INSERT INTO lista_contenido (orden, lista_reproduccion_fk, contenido_multimedia_fk) VALUES (?,?,?)",
    [objetoContenido.orden, objetoContenido.lista_reproduccion_fk, objetoContenido.contenido_multimedia_fk]
  );
  conexion.release();
  if (resultado.affectedRows === 0) {
    throw createHttpError(400, "Error en la inserción de datos");
  }
  return resultado;

}


export const añadirRecursoListaService = async (objetoContenido) => {
  const conexion = await conexionBD();

  try {
    // 🔎 1. Verificar si el recurso ya está en la lista
    const [existente] = await conexion.execute(
      `SELECT * FROM contenido_lista_recursos 
       WHERE respuesta_fk = ? AND lista_recursos_fk = ?`,
      [objetoContenido.respuesta_fk, objetoContenido.lista_recursos_fk]
    );

    if (existente.length > 0) {
      throw createHttpError(400, "El recurso ya está en esta carpeta");
    }

    // ✅ 2. Insertar si no existe
    const [resultado] = await conexion.execute(
      `INSERT INTO contenido_lista_recursos (respuesta_fk, lista_recursos_fk) VALUES (?, ?)`,
      [objetoContenido.respuesta_fk, objetoContenido.lista_recursos_fk]
    );

    if (resultado.affectedRows === 0) {
      throw createHttpError(400, "Error en la inserción de datos");
    }

    return resultado;
  } finally {
    // 🔒 Liberar conexión aunque ocurra error
    conexion.release();
  }
};


export const obtenerContenidoUltimoOrden = async (lista_reproduccion_fk) => {
  //console.log("La lista a buscar es ", lista_reproduccion_fk);
  const conexion = await conexionBD();
  const [rows, fields] = await conexion.execute(
    "SELECT * FROM lista_contenido WHERE lista_reproduccion_fk = ? ORDER BY orden DESC LIMIT 1",
    [lista_reproduccion_fk]

    // "SELECT MAX(lr.nombre), MAX(lr.usuario_fk), MAX(lr.descripcion), COUNT(lc.contenido_multimedia_fk) FROM lista_reproduccion lr JOIN lista_contenido lc ON lc.lista_reproduccion_fk=lr.id WHERE lista_reproduccion_fk = ? ORDER BY orden DESC LIMIT 1",    
    // [lista_reproduccion_fk]
  );
  conexion.release();
  //console.log("El datos es ", rows[0]);
  return rows[0];
}

export const obtenerCancionesLista = async (lista_reproduccion_fk) => {
  const conexion = await conexionBD();
  const [rows, fields] = await conexion.execute(

    `SELECT
    l.id AS idMult,
    li.nombre AS playlist,
    li.descripcion,
    l.lista_reproduccion_fk,
    c.id,
    c.archivo,
    c.nombre,
    a.nombre AS artista,
    cat.nombre AS categoria,
    t.nombre AS tipo
  FROM
  contenido_multimedia c
  JOIN 
    lista_contenido l ON l.contenido_multimedia_fk= c.id
  JOIN 
    lista_reproduccion li ON l.lista_reproduccion_fk=li.id
  JOIN
    artista a ON c.artista_fk = a.id
  JOIN
    categoria cat ON c.categoria_fk = cat.id
  JOIN
    tipo t ON c.tipo_fk = t.id
  WHERE
    l.lista_reproduccion_fk = ?`,
    [lista_reproduccion_fk]
  );
  conexion.release();
  return rows;
}


export const obtenerArchivosCarpeta = async (carpeta) => {
  const conexion = await conexionBD();
  const [rows, fields] = await conexion.execute(

    `SELECT c.id, r.titulo as titulo, r.archivo
     FROM contenido_lista_recursos c 
     JOIN respuesta r ON c.respuesta_fk = r.id
     where c.lista_recursos_fk=?;`,
    [carpeta]
  );
  conexion.release();
  console.log(rows);
  
  return rows;
}

export const obtenerListaPaquete = async (paqueteId) => {
  const conexion = await conexionBD();
  const rows = await conexion.execute(

    `SELECT
    id
    FROM
    lista_reproduccion
  
    WHERE
    id = ?`,
    [paqueteId]
  );
  conexion.release();
  //console.log(rows);

  return rows[0];
}


export const obtenerListasUser = async (usuario_fk) => {
  const conexion = await conexionBD();
  const rows = await conexion.execute(

    `SELECT
    *
    FROM
    lista_reproduccion
  
    WHERE
    usuario_fk = ?`,
    [usuario_fk]
  );
  conexion.release();
  //console.log(rows);

  return rows[0];
}

export const obtenerListasRecursos = async (enlace_fk) => {
  const conexion = await conexionBD();
  const rows = await conexion.execute(

    `SELECT
    *
    FROM
    lista_recursos

  
    WHERE
    usuario_fk = ?`,
    [enlace_fk]
  );
  conexion.release();
  //console.log(rows);

  return rows[0];
}


export const CambiarListaPaquete = async (enlaceId, listaInicial, listaSecundaria) => {

  //console.log("LLEgué aquí back con ", enlaceId, listaInicial, listaSecundaria);

  const conexion = await conexionBD();
  try {
    // Comenzar una transacción
    await conexion.beginTransaction();


    // Actualizar el paquete_fk a 1 para registros con listaInicial
    await conexion.execute(
      `
      UPDATE lista_reproduccion
      SET enlace_fk = 1
      WHERE id = ?
      `,
      [listaInicial]
    );

    // Actualizar el paquete_fk al nuevo enlaceId para registros con listaSecundaria
    await conexion.execute(
      `
      UPDATE lista_reproduccion
      SET enlace_fk = ?
      WHERE id = ?
      `,
      [enlaceId, listaSecundaria]
    );



    // Confirmar los cambios
    await conexion.commit();

    //console.log("Actualización exitosa");
    return { success: true, message: "Actualización exitosa" };
  } catch (error) {
    // Revertir los cambios si ocurre un error
    await conexion.rollback();
    console.error("Error al actualizar el paquete:", error);
    return { success: false, message: "Error al actualizar el paquete", error };
  } finally {
    // Liberar la conexión
    conexion.release();
  }
};


export const eliminarContenidoMul = async (id) => {
  const conexion = await conexionBD();
 // console.log("LA canción a eliminar es", id);
  try {
    const [result] = await conexion.execute(
      "DELETE FROM lista_contenido WHERE id = ?",
      [id]
    );
    conexion.release();
    return result.affectedRows; // Devolvemos el número de filas afectadas
  } catch (error) {
    console.error('Error al eliminar el contenido:', error);
    throw error;
  } finally {
    if (conexion) conexion.release();
  }
};


export const obtenerListaRecursoPorIdService = async (id) => {
  const conexion = await conexionBD();
  const [rows] = await conexion.execute(
    `SELECT * FROM lista_recursos WHERE id = ?`,
    [id]
  );
  conexion.release();

  return rows.length > 0 ? rows[0] : null;
};


export const obtenerListaReproduccionPorIdService = async (id) => {
  const conexion = await conexionBD();
  const [rows] = await conexion.execute(
    `SELECT * FROM lista_reproduccion WHERE id = ?`,
    [id]
  );
  conexion.release();

  return rows.length > 0 ? rows[0] : null;
};
