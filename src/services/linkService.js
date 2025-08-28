import { conexionBD } from "../config/conexion.js";
import { v4 as uuidv4 } from "uuid";

export const obtenerLinksPaqueteId = async (id) => {
  const conexion = await conexionBD();
  const [enlaces] = await conexion.query(
    "SELECT * FROM enlace WHERE paquete_id=?",
    [id]
  );
  conexion.release();
  return enlaces;
};

export const obtenerArchivoPaqueteService = async (
  userId,
  paqueteId,
  tipoId,
  enlaceId
) => {
  //console.log("eL ENLACE ES ", enlaceId);
  const conexion = await conexionBD();
  try {
    const [resultado] = await conexion.query(
      `SELECT DISTINCT r.id as "respuestaId",
       r.titulo,
       r.archivo,
       p.id as "paqueteId",
       p.limite_canciones,
       p.limite_promociones,
       p.limite_jingles,
       s.tipo_fk,
       r.fecha,
       GROUP_CONCAT(lr.nombre) AS carpetas
FROM respuesta r
LEFT JOIN solicitud s ON r.solicitud_fk = s.id
JOIN paquete p ON s.paquete_fk = p.id
LEFT JOIN contenido_lista_recursos clr ON r.id = clr.respuesta_fk
LEFT JOIN lista_recursos lr ON clr.lista_recursos_fk = lr.id
WHERE s.usuario_fk = ?
  AND s.estado = 'aprobado'
  AND s.tipo_fk = ?
GROUP BY r.id, r.titulo, r.archivo, p.id, p.limite_canciones,
         p.limite_promociones, p.limite_jingles, s.tipo_fk, r.fecha
ORDER BY r.fecha DESC;
`,
      [userId, tipoId, paqueteId]
    );
    //console.log(resultado);

    return resultado; // Siempre retorna un arreglo, vacío si no hay resultados.
  } finally {
    conexion.release();
  }
};

export const obtenerEnlaceServicio = async (id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    "SELECT * FROM enlace WHERE id = ?",
    [id]
  );
  conexion.release();

  if (resultado.length > 0) {
    return resultado[0];
  } else {
    return null;
  }
};

// export const obtenerDataListaPaquete = async (id) => {
//   const conexion = await conexionBD();
//   const [resultado] = await conexion.query(

//     `SELECT
//       l.id,
//       l.nombre,
//       l.descripcion,
//       COUNT(lc.id) AS 'Numcanciones',
//       p.limite_canciones
//       FROM lista_reproduccion l
//       JOIN paquete p ON l.paquete_fk = p.id
//       LEFT JOIN lista_contenido lc ON lc.lista_reproduccion_fk = l.id
//       WHERE l.id = ?
//       GROUP BY l.id, l.nombre, l.descripcion, p.limite_canciones;`,
//     [id]
//   );
//   conexion.release();
//   return resultado

// };

export const obtenerDataListaPaquete = async (id) => {
  const conexion = await conexionBD();

  try {
    // Primera consulta
    const [resultado] = await conexion.query(
      `SELECT 
    l.id, 
    l.nombre, 
    l.descripcion, 
    COUNT(DISTINCT lc.id) AS 'Numcanciones',
    p.limite_canciones
    FROM lista_reproduccion l
    JOIN enlace e ON l.enlace_fk = e.id
    JOIN paquete p ON e.paquete_id = p.id
    LEFT JOIN lista_contenido lc ON lc.lista_reproduccion_fk = l.id
    WHERE l.id = ?
    GROUP BY l.id, l.nombre, l.descripcion, p.limite_canciones;`,
      [id]
    );

    // Segunda consulta
    const [resultadoListaContenido] = await conexion.query(
      `SELECT 
        lc.contenido_multimedia_fk,
        lr.id
      FROM lista_contenido lc
      JOIN lista_reproduccion lr
      ON lc.lista_reproduccion_fk = lr.id
      WHERE lr.id = ?;`,
      [id]
    );

    // Devolver ambos resultados en un solo objeto
    return {
      listaReproduccion: resultado,
      contenidoMultimedia: resultadoListaContenido,
    };
  } catch (error) {
    console.error("Error ejecutando las consultas:", error);
    throw error;
  } finally {
    conexion.release();
  }
};

export const obtenerCanListaPaquete = async (id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    `SELECT 
      l.id, 
      l.nombre, 
      l.descripcion, 
      COUNT(lc.id) AS 'Numcanciones',
      p.limite_canciones
      FROM lista_reproduccion l
      LEFT JOIN enlace e ON l.enlace_fk=e.id
      LEFT JOIN lista_contenido lc ON lc.lista_reproduccion_fk = l.id
      JOIN paquete p ON e.paquete_id=p.id
      WHERE e.id=?
      GROUP BY l.id, l.nombre, l.descripcion, p.limite_canciones;`,
    [id]
  );

  conexion.release();
  return resultado;
};

// export const crearRespuestaServicio = async (respuesta) => {
//   console.log("Aqui llego la respuesta:" + respuesta.mensaje+ respuesta.archivo + respuesta.fecha);
//   const { mensaje, archivo, fecha, user, solicitud } = respuesta;
//   const conexion = await conexionBD();

//   const [resultado, campos] = await conexion.execute(
//     "INSERT INTO respuesta (mensaje, archivo, fecha, usuario_fk, solicitud_fk) VALUES (?, ?, ?, ?, ?)",
//     [mensaje, archivo, fecha, user, solicitud]
//   );
//   const idRespuestaInsertado = resultado.insertId;
//   const obtenerRespuesta = await obtenerRespuestaServicio(idRespuestaInsertado);
//   conexion.release();
//   return obtenerRespuesta;
// };

export const actualizarNombreEnlaceSevicio = async (nombreUpdate, id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    "UPDATE enlace SET nombre_enlace = ? WHERE id = ?",
    [nombreUpdate, id]
  );
  const respuestaActualizada = await obtenerEnlaceServicio(id);
  conexion.release();
  return respuestaActualizada;
};

// Función para generar un enlace con token
export const generarTokenEnlaceServicio = async (id, dispositivo, password) => {
  const conexion = await conexionBD();
  const token = uuidv4(); // Generar token único

  const [resultado] = await conexion.query(
    `UPDATE enlace 
     SET token = ?, dispositivo = ?, password = ?, estado = 'disponible', activo = 0, ultimo_latido = NULL 
     WHERE id = ?`,
    [token, dispositivo, password, id]
  );

  conexion.release();

  if (resultado.affectedRows > 0) {
    return { token };
  } else {
    throw new Error("No se pudo generar el token para el enlace.");
  }
};

export const validarTokenEnlaceServicio = async (token) => {
  const conexion = await conexionBD();

  try {
    const [rows] = await conexion.query(
      "SELECT * FROM enlace WHERE token = ?",
      [token]
    );

    if (rows.length === 0) {
      throw new Error("Token no válido."); // solo si no existe
    }

    const enlace = rows[0];

    // Si estaba activo pero ya pasaron 5 minutos sin latido → liberamos
    const ahora = new Date();
    let tokenActivo = false;

    if (enlace.activo === 1) {
      if (enlace.ultimo_latido) {
        const ultimoLatido = new Date(enlace.ultimo_latido);
        const diferencia = (ahora - ultimoLatido) / 1000 / 60; // minutos
        if (diferencia <= 5) {
          tokenActivo = true;
        } else {
          // liberar token
          await conexion.query("UPDATE enlace SET activo = 0 WHERE token = ?", [
            token,
          ]);
          enlace.activo = 0;
        }
      } else {
        // Si nunca tuvo latido, no bloquear
        tokenActivo = false;
      }
    }

    if (tokenActivo) {
      throw new Error("El token ya está en uso por otro dispositivo.");
    }

    // Devolvemos el estado del token en lugar de lanzar throw
    return {
      valido: true,
      activo: enlace.activo === 1, // fuerza boolean
      token: enlace.token,
      id_enlace: enlace.id,
    };
  } finally {
    conexion.release();
  }
};

export const marcarTokenEnUsoServicio = async (token) => {
  const conexion = await conexionBD();

  try {
    const [result] = await conexion.query(
      "UPDATE enlace SET activo = 1, ultimo_latido = NOW() WHERE token = ? AND (activo = 0 OR activo IS NULL)",
      [token]
    );

    return {
      actualizado: result.affectedRows > 0,
      message: "Token marcado como en uso.",
    };
  } finally {
    conexion.release();
  }
};


export const liberarTokenServicio = async (token) => {
  const conexion = await conexionBD();
  try {
    await conexion.query(
      "UPDATE enlace SET activo = 0, ultimo_latido = NULL WHERE token = ?",
      [token]
    );
    // No importa si affectedRows = 0; ya está libre o el token no existe.
    return { message: "Token liberado (idempotente)." };
  } finally {
    conexion.release();
  }
};



export const validarPasswordServicio = async (token, password) => {
  const conexion = await conexionBD();

  try {
    const [rows] = await conexion.query(
      "SELECT password FROM enlace WHERE token = ?",
      [token]
    );

    //console.log(rows[0]);

    if (rows.length === 0 || rows[0].password !== password) {
      //console.log("False");
      return { success: false, message: "Password incorrecto" };
    }
    //console.log("True");
    return {
      success: true,
      message: "Password validado y token marcado como en uso.",
    };
  } catch (error) {
    throw error;
  } finally {
    conexion.release();
  }
};

export const marcarTokenDisponibleServicio = async (token) => {
  const conexion = await conexionBD();

  try {
    const [result] = await conexion.query(
      "UPDATE enlace SET estado = 'disponible' WHERE token = ?",
      [token]
    );

    if (result.affectedRows === 0) {
      throw new Error(
        "No se pudo marcar el token como disponible. Verifica que esté en uso."
      );
    }

    return { message: "Token marcado como disponible." };
  } catch (error) {
    throw error;
  } finally {
    conexion.release();
  }
};

export const actualizarLatidoServicio = async (token) => {
  const conexion = await conexionBD();

  try {
    const [result] = await conexion.query(
      "UPDATE enlace SET ultimo_latido = NOW() WHERE token = ? AND activo = 1",
      [token]
    );

    if (result.affectedRows === 0) {
      throw new Error(
        "No se pudo actualizar el latido. El token no está activo."
      );
    }

    return { message: "Latido actualizado." };
  } finally {
    conexion.release();
  }
};

// Obtiene todos los tokens activos
export const obtenerTokensActivos = async () => {
  const conexion = await conexionBD();
  try {
    const [rows] = await conexion.query(
      "SELECT id, token, ultimo_latido FROM enlace WHERE activo = 1"
    );
    return rows; // Array de objetos {id, token, ultimo_latido}
  } finally {
    conexion.release();
  }
};

// Libera automáticamente los tokens que llevan más de X segundos sin latido
export const liberarTokensInactivos = async (segundos = 60) => {
  const tokensActivos = await obtenerTokensActivos();
  const ahora = new Date();

  for (const t of tokensActivos) {
    const ultimoLatido = t.ultimo_latido ? new Date(t.ultimo_latido) : null;
    const diffSegundos = ultimoLatido ? (ahora - ultimoLatido) / 1000 : Infinity;

    if (!ultimoLatido || diffSegundos > segundos) {
      // Liberar token
      await liberarTokenServicio(t.token);
      console.log(`Token ${t.token} liberado automáticamente (inactivo ${diffSegundos}s)`);
    }
  }
};

