import { conexionBD } from "../config/conexion.js";
import { enviarCorreo } from "./emailServide.js";
import { ePaycoService } from "./epaycoService.js";

export const obtenerRespuestasServicio = async () => {
  const conexion = await conexionBD();
  const [respuestas, campos] = await conexion.query("SELECT * FROM respuesta");
  conexion.release();
  return respuestas;
};

export const obtenerRespuestasServicioId = async (id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    `
    SELECT
  s.descripcion,
  r.id,
  r.titulo,
  r.mensaje,
  r.archivo,
  r.fecha,
  r.parent_id,
  r.solicitud_fk,
  s.estado,
  CONCAT(u.nombre, ' ', u.apellido) AS nombre_usuario
FROM 
  respuesta r
JOIN 
  usuario u
ON
  r.usuario_fk = u.id
JOIN 
  solicitud s
ON
  r.solicitud_fk = s.id
WHERE s.id = ?
ORDER BY 
  r.fecha DESC

  `,
    [id]
  );
  conexion.release();
  if (resultado.length > 0) {
    return resultado;
  } else {
    return null;
  }
};


export const obtenerRespuestaServicio = async (id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    `SELECT 
    r.id,
    r.mensaje,
    r.titulo,
    CONCAT(u.nombre, ' ', u.apellido) AS nombre_usuario,
    u.correo,
    u.id as userId
FROM 
    respuesta r
LEFT JOIN 
    solicitud s 
ON 
    r.solicitud_fk = s.id
LEFT JOIN 
    usuario u 
ON 
    s.usuario_fk = u.id
WHERE 
    r.id = ?`
    ,
    [id]
  );
  console.log(resultado)
  conexion.release();

  return resultado
};


export const crearRespuestaServicio = async (respuesta) => {
  const { mensaje, titulo, archivo, fecha, user, solicitud, parentId } = respuesta;
  const conexion = await conexionBD();

  try {
    // Asegúrate de incluir parentId en la inserción. Añade comillas a las consultas de inserción
    const [resultado] = await conexion.execute(
      "INSERT INTO respuesta (mensaje, titulo, archivo, fecha, usuario_fk, solicitud_fk, parent_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [mensaje, titulo, archivo, fecha, user, solicitud, parentId]
    );

    const idRespuestaInsertado = resultado.insertId;
    // Actualizar el estado de la solicitud si necesario
    await conexion.execute(
      "UPDATE solicitud SET estado = 'para aprobar' WHERE id = ?",
      [solicitud]
    );

    // Obtener la respuesta insertada
    const obtenerRespuesta = await obtenerRespuestaServicio(idRespuestaInsertado);
    console.log(obtenerRespuesta);
   //destinatario=obtenerRespuesta[0].correo
    

    const year = new Date().getFullYear();
    const opcionesEmail = {
      from: "responderechonexus@gmail.com", // Correo del sistema
      to: obtenerRespuesta[0].correo, // Correo del usuario
      subject: "Hemos respondido a tu solicitud 🆕",
      template: "newResponse",
      context: {
        descripcion: `Hemos generado el recurso <strong>${obtenerRespuesta[0].titulo}</strong>,listo para tu revisión.</p>`,
        usuario: obtenerRespuesta[0].nombre_usuario,
        year: year, // Añadir el año dinámico al contexto
        enlace: "http://echonexus.co/"
      },
    };

    enviarCorreo(opcionesEmail);

    const notificacion = {
      nombre: `Hemos respondido tu solicitud`, 
      mensaje: `Hemos generado el recurso **${obtenerRespuesta[0].titulo}**, listo para tu revisión.`,
      tipo: `Respuesta solicitud`, 
      paquete_fk: obtenerRespuesta[0].userId
  };
  
  await ePaycoService.addNotificacionService(notificacion)

    return obtenerRespuesta;
  } catch (error) {
    console.error("Error al insertar la respuesta y actualizar la solicitud:", error);
    throw error;
  } finally {
    conexion.release();
  }
};


export const actualizarRespuestaSevicio = async (respuestaUpdate, id) => {
  const conexion = await conexionBD();
  try {
    const [resultado] = await conexion.query(
      "UPDATE respuesta SET ? WHERE id = ?",
      [respuestaUpdate, id]
    );
    if (resultado.affectedRows === 0) {
      throw new Error("No se encontró la respuesta para actualizar");
    }
    const respuestaActualizada = await obtenerRespuestaServicio(id);
    return respuestaActualizada;
  } catch (error) {
    console.error("Error al actualizar la respuesta:", error);
    throw error;
  } finally {
    conexion.release();
  }
};



