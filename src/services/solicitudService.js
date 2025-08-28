import { conexionBD } from "../config/conexion.js";
import { enviarCorreo } from "./emailServide.js";
import { ePaycoService } from "./epaycoService.js";

export const obtenerSolicitudesServicio = async () => {
  const conexion = await conexionBD();
  const [solicitudes, campos] = await conexion.query(
    `
    SELECT 
  s.id, 
  s.descripcion, 
  t.nombre as "tipo", 
  s.tipo_voz, 
  s.intencion,
  s.fecha_inicio, 
  s.estado, 
  s.pago_fk,
  CONCAT(u.nombre, ' ', u.apellido) AS nombre_usuario
FROM 
  solicitud s
JOIN 
  tipo t 
ON 
  s.tipo_fk = t.id
JOIN
  usuario u
ON
  s.usuario_fk = u.id
ORDER BY 
  CASE 
    WHEN s.estado = 'pendiente' THEN 0 
    ELSE 1 
  END, 
  s.fecha_inicio DESC,
  s.pago_fk ASC
  ;

`);
  conexion.release();
  return solicitudes;
};

export const obtenerSolicitudServicio = async (id) => {
  console.log("Si llega al sergicio?");
  
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    `
    SELECT 
    s.id, 
    s.descripcion, 
    t.nombre AS "tipo", 
    s.tipo_voz, 
    s.intencion,
    s.fecha_inicio, 
    s.estado, 
    CONCAT(u.nombre, ' ', u.apellido) AS nombre_usuario,
    u.correo AS correo_usuario,
    u.id AS userId,
    p.vendedor_fk AS vendedorId,
    CONCAT(v.nombre, ' ', v.apellido) AS nombre_vendedor,
    v.correo AS correo_vendedor
    
FROM 
    solicitud s
JOIN 
    tipo t 
    ON s.tipo_fk = t.id
JOIN
    usuario u 
    ON s.usuario_fk = u.id
JOIN
    paquete p 
    ON s.paquete_fk = p.id
JOIN 
    usuario v 
    ON p.vendedor_fk = v.id

WHERE 
    s.id = ?
  `,
    [id]
  );
  console.log(resultado[0]);
  
  conexion.release();
  if (resultado.length > 0) {
    return resultado[0];
  } else {
    return null;
  }
};

export const obtenerSolicituRealizada = async (paquete) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    `
    SELECT * FROM solicitud 
    WHERE paquete_fk = ?
  `,
    [paquete]
  );
  conexion.release();
  if (resultado.length > 0) {
    return resultado[0];
  } else {
    return null;
  }
};



export const crearSolicitudServicio = async (solicitud) => {
  if (!solicitud.descripcion || !solicitud.tipo_fk || !solicitud.tipo_voz || !solicitud.fechaInicio || !solicitud.usuario_fk) {
    throw new Error('Datos incompletos');
  }

  const conexion = await conexionBD();

  try {
    // Construimos la consulta dinámica para manejar el campo opcional pago_fk
    const campos = [
      'descripcion',
      'tipo_fk',
      'tipo_voz',
      'intencion',
      'fecha_inicio',
      'fecha_finalizacion',
      'estado',
      'usuario_fk',
      'paquete_fk'
    ];
    const valores = [
      solicitud.descripcion,
      solicitud.tipo_fk,
      solicitud.tipo_voz,
      solicitud.intencion || null,
      solicitud.fechaInicio,
      solicitud.fechaFinalizacion || null,
      solicitud.estado,
      solicitud.usuario_fk,
      solicitud.paquete_fk,
    ];

    // Agregar pago_fk si está presente
    if (solicitud.pago_fk) {
      campos.push('pago_fk');
      valores.push(solicitud.pago_fk);
    }

    const consultaSQL = `INSERT INTO solicitud (${campos.join(', ')}) VALUES (${campos.map(() => '?').join(', ')})`;

    const [resultado] = await conexion.execute(consultaSQL, valores);

    const idSolicitudInsertado = resultado.insertId;
    const obtenerSolicitud = await obtenerSolicitudServicio(idSolicitudInsertado);

    const year = new Date().getFullYear();

    const opcionesEmail = {
      from: "responderechonexus@gmail.com", // Correo del sistema
      to: obtenerSolicitud.correo_vendedor, // Correo del administrador
      subject: "Nueva solicitud registrada 🆕",
      template: "newRequest",
      context: {
        tipo: obtenerSolicitud.tipo,
        descripcion: obtenerSolicitud.descripcion,
        usuario:obtenerSolicitud.nombre_usuario,
        year: year, // Añadir el año dinámico al contexto
        enlace :"http://echonexus.co//formsolicitudes"
      },
    };

    enviarCorreo(opcionesEmail);

    const notificacion={
      nombre:`Nueva solicitud de ${obtenerSolicitud.tipo} registrada`, 
      mensaje:`Se ha solicitado un(a) ${obtenerSolicitud.tipo}`,
      tipo:`Solicitud ${obtenerSolicitud.tipo}`, 
      paquete_fk:obtenerSolicitud.vendedorId // Referencia del usuario
  }
  await ePaycoService.addNotificacionService(notificacion)


    return obtenerSolicitud;
  } catch (error) {
    console.error('Error al crear la solicitud:', error);
    throw new Error('Error en el servidor');
  } finally {
    conexion.release();
  }
};


export const obtenerSolicitudCancion = async (id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    `
    SELECT 
    u.id as userId, s.id, s.autor, s.cancion, s.fecha_inicio, s.estado, CONCAT(u.nombre, ' ', u.apellido) AS nombre_usuario, u.correo 
    FROM solicitud_canciones s JOIN usuario u ON s.usuario_fk = u.id
    
    WHERE s.id = ?
  `,
    [id]
  );
  conexion.release();
  if (resultado.length > 0) {
    return resultado[0];
  } else {
    return null;
  }
};

export const obtenerSolicitudesCancionesServicio = async () => {
  const conexion = await conexionBD();
  const [solicitudes, campos] = await conexion.query(
    `
    SELECT s.id, s.autor, s.cancion, s.fecha_inicio, s.estado, CONCAT(u.nombre, ' ', u.apellido) AS nombre_usuario FROM solicitud_canciones s JOIN usuario u ON s.usuario_fk = u.id ORDER BY CASE WHEN s.estado = 'pendiente' THEN 0 ELSE 1 END, s.fecha_inicio DESC;

`);
  conexion.release();
  return solicitudes;
};

export const solicitarCancionServicio = async (solicitud) => {

  const conexion = await conexionBD();
  try {
    const [resultado] = await conexion.execute(
      "INSERT INTO solicitud_canciones (autor, cancion,usuario_fk, estado, fecha_inicio, fecha_finalizacion)  VALUES (?, ?, ?, ?, ?, ?)",
      [
        solicitud.autor,
        solicitud.cancion,
        solicitud.usuario_fk,
        solicitud.estado,
        solicitud.fechaInicio,
        solicitud.fechaFinalizacion || null
      ]
    );

    const idSolicitudInsertado = resultado.insertId;
    const obtenerSolicitud = await obtenerSolicitudCancion(idSolicitudInsertado);

    const year = new Date().getFullYear();
    const opcionesEmail = {
      from: "responderechonexus@gmail.com", // Correo del sistema
      to: "responderechonexus@gmail.com", // Correo del administrador pilas cómo manejar?
      subject: "Nueva solicitud de canción registrada 🆕",
      template: "newRequest",
      context: {
        tipo: "Nueva Canción",
        descripcion: `¡Hola! Quisiera que se agregue al catálogo de canciones, la canción <strong>${obtenerSolicitud.cancion} de ${obtenerSolicitud.autor} </strong>`,
        usuario:obtenerSolicitud.nombre_usuario,
        year: year, // Añadir el año dinámico al contexto
        enlace :"http://echonexus.co/"
      },
    };

    enviarCorreo(opcionesEmail);

    const notificacion={
      nombre:`Se ha generado una nueva solicitud de canción`, // Fecha del pago
      mensaje:`Se ha solicitado la canción ${obtenerSolicitud.cancion} de ${obtenerSolicitud.autor}`,
      tipo:"Solicitud Canción", 
      paquete_fk:1 // Referencia del usuario
  }
    await ePaycoService.addNotificacionService(notificacion)

    return resultado;
  } catch (error) {
    console.error('Error al crear la solicitud:', error);
    console.log('Error al crear la solicitud:', error);
    throw new Error('Error en el servidor');
  } finally {
    conexion.release();
  }
};

export const obtenerSolicitudeCancionesUsuario = async (usuario) => {
  console.log("Aquí bajo al service ", usuario);

  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    `
    SELECT s.id,s.autor, s.cancion, s.fecha_inicio, s.fecha_finalizacion, s.estado, s.usuario_fk AS "usuario generador"
    FROM solicitud_canciones s
    WHERE s.usuario_fk = ?;

  `,
    [usuario]
  );
  console.log(resultado);


  conexion.release();
  return resultado;

};

export const verificarSolicitudService = async (id) => {
  try {
    console.log("Aquí bajo al service ", id);

    const conexion = await conexionBD();
    const [resultado] = await conexion.query(
      `SELECT * FROM solicitud WHERE pago_fk = ?;`,
      [id]
    );

    // Devuelve un objeto indicando si ya existe una solicitud
    return { exists: resultado.length > 0 };
  } catch (error) {
    console.error("Error en verificarSolicitudService:", error);
    throw new Error("Error al verificar la solicitud.");
  }
};


export const actualizarSolicitudServicio = async (solicitudUpdate, id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    "UPDATE solicitud SET ? WHERE id = ?",
    [solicitudUpdate, id]
  );
  const solicitudActualizada = await obtenerSolicitudServicio(id);
  conexion.release();
  return solicitudActualizada;
};

export const obtenerClientesServicio = async () => {
  const conexion = await conexionBD();
  const [clientes, campos] = await conexion.execute(
    "SELECT id,nombre,apellido,correo FROM usuario WHERE rol=?",
    ["Cliente"]
  );
  conexion.release();
  return clientes;


}

export const aprobarSolicitudServicio = async (id) => {
  //console.log("el id de la solicitud" + id);
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    "UPDATE solicitud SET estado='aprobado' WHERE id = ?",
    [id]
  );
  
 
    
  return resultado;
}

export const aprobarSolicitudCancionesServicio = async (id) => {
  console.log("El id de la solicitud de la canción: " + id);

  // Obtener la fecha actual
  const fechaActual = new Date();

  // Formatear la fecha en el formato 'YYYY-MM-DD HH:MM:SS' para MySQL
  const formattedFechaActual = fechaActual.toISOString().slice(0, 19).replace('T', ' ');

  try {
    const conexion = await conexionBD();
    const [resultado] = await conexion.query(
      "UPDATE solicitud_canciones SET estado='aprobado', fecha_finalizacion=? WHERE id = ?",
      [formattedFechaActual, id]
    );
    console.log(resultado);


    // Obtener la respuesta insertada
    const obtenerRespuesta = await obtenerSolicitudCancion(id);
    console.log(obtenerRespuesta);
   //destinatario=obtenerRespuesta[0].correo
    

    const year = new Date().getFullYear();
    const opcionesEmail = {
      from: "responderechonexus@gmail.com", // Correo del sistema
      to: obtenerRespuesta.correo, // Correo del usuario
      subject: "Se ha generado la respuesta a tu solicitud 🆕",
      template: "newResponse",
      context: {
        descripcion: `Hemos agregado tu canción <strong>${obtenerRespuesta.cancion}</strong> de <strong>${obtenerRespuesta.autor}</strong>, ya la encuentras disponible en nuestro catálogo de canciones</p>`,
        usuario: obtenerRespuesta.nombre_usuario,
        year: year, // Añadir el año dinámico al contexto
        enlace: "http://echonexus.co/"
      },
    };

    enviarCorreo(opcionesEmail);

    const notificacion = {
      nombre: `Se ha generado la respuesta a su solicitud de canción`, // Fecha del pago
      mensaje: `La canción ${obtenerSolicitud.cancion} de ${obtenerSolicitud.autor} ha sido agregada al catálogo`,
      tipo: "Respuesta Solicitud Canción",
      paquete_fk: obtenerRespuesta.userId // Referencia del usuario
    }
    await ePaycoService.addNotificacionService(notificacion)
    
    return resultado;
  } catch (error) {
    console.error('Error al aprobar la solicitud de canciones:', error);
    throw error; // Para capturar y manejar correctamente el error en otras capas
  }
};

export const rechazarSolicitudCancionesServicio = async (id) => {
  console.log("El id de la solicitud a rechazar la canción: " + id);

  // Obtener la fecha actual
  const fechaActual = new Date();

  // Formatear la fecha en el formato 'YYYY-MM-DD HH:MM:SS' para MySQL
  const formattedFechaActual = fechaActual.toISOString().slice(0, 19).replace('T', ' ');

  try {
    const conexion = await conexionBD();
    const [resultado] = await conexion.query(
      "UPDATE solicitud_canciones SET estado='no disponible', fecha_finalizacion=? WHERE id = ?",
      [formattedFechaActual, id]
    );
    console.log(resultado);

     // Obtener la respuesta insertada
     const obtenerRespuesta = await obtenerSolicitudCancion(id);
     console.log(obtenerRespuesta);
    //destinatario=obtenerRespuesta[0].correo

    const notificacion = {
      nombre: `Se ha generado la respuesta a su solicitud de canción`, // Fecha del pago
      mensaje: `La canción ${obtenerRespuesta.cancion} de ${obtenerRespuesta.autor} no se encuentra disponible`,
      tipo: "Respuesta Solicitud Canción",
      paquete_fk: obtenerRespuesta.userId // Referencia del usuario
    }
    await ePaycoService.addNotificacionService(notificacion)

    return resultado;
  } catch (error) {
    console.error('Error al rechazar la solicitud de canciones:', error);
    throw error; // Para capturar y manejar correctamente el error en otras capas
  }
};



export const obtenerSolicitudesUsuario = async (usuario) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    `
   SELECT 
    s.id,
    s.descripcion,
    t.nombre,
    s.tipo_voz,
    s.intencion,
    s.fecha_inicio,
    s.fecha_finalizacion,
    s.estado,
    s.usuario_fk AS "usuario_generador",
    s.paquete_fk,
    s.pago_fk
FROM 
    solicitud s
LEFT JOIN 
    paquete p ON s.paquete_fk = p.id
JOIN 
    tipo t ON s.tipo_fk = t.id
WHERE 
    p.usuario_fk = 2 OR s.usuario_fk = ?
ORDER BY 
    s.fecha_inicio  DESC, 
    s.pago_fk ASC;



  `,
    [usuario]
  );

  conexion.release();
  if (resultado.length > 0) {
    return resultado;
  } else {
    return null;
  }
};

export const countSolicitudesRealizadas = async (paquete) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    `
    SELECT tipo_fk, COUNT(*) AS cantidad
FROM solicitud
WHERE tipo_fk IN (2, 3) and paquete_fk=?
GROUP BY tipo_fk

  `,
    [paquete]
  );
  console.log(resultado)
  conexion.release();
  if (resultado.length > 0) {
    return resultado;
  } else {
    return null;
  }
};