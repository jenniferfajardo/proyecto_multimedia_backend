import { conexionBD } from "../config/conexion.js";
import { encriptarClave, verificarClave } from "../helper/encriptacion.js";
import { obtenerFechaActual, sumarFechaActual } from "../helper/fechas.js";
import { enviarCorreo } from "./emailServide.js";


export const obtenerUsuariosServicio = async (filters = {}) => {
  const conexion = await conexionBD();
  let query = "SELECT * FROM usuario";
  // Verificar si se proporcionaron filtros
  const filterKeys = Object.keys(filters);
  if (filterKeys.length > 0) {
    // Construir la cláusula WHERE con los filtros proporcionados
    const whereClause = filterKeys.map(key => `${key} = ?`).join(" AND ");
    query += ` WHERE ${whereClause}`;

    // Obtener los valores de los filtros
    const filterValues = filterKeys.map(key => filters[key]);

    // Ejecutar la consulta con los filtros proporcionados
    const [usuarios, campos] = await conexion.query(query, filterValues);
    conexion.release();
    return usuarios;
  } else {
    // Si no se proporcionaron filtros, ejecutar la consulta sin ninguna condición WHERE
    const [usuarios, campos] = await conexion.query(query);
    conexion.release();
    return usuarios;
  }
};

export const obtenerUsuarioServicio = async (id) => {
  const conexion = await conexionBD();
  //console.log("Aquí llegó "+id);
  const [resultado] = await conexion.query(
    "SELECT u.*, e.nombre as 'empresa' FROM usuario u LEFT JOIN empresa e ON e.usuario_fk=u.id WHERE u.id = ?",
    [id]
  );
  conexion.release();
  //console.log(resultado);
  if (resultado.length > 0) {
    
    return resultado[0];
  } else {
    return null;
  }
};

export const crearUsuarioServicio = async (usuario) => {
  try {
    console.log(usuario);
    const conexion = await conexionBD();
    const clave = await encriptarClave("12345");
    const estado = true;

    const [resultado, campos] = await conexion.execute(
      "INSERT INTO usuario (nombre, apellido, telefono, correo, clave, rol, estado) VALUES (?,?,?,?,?,?,?)",
      [usuario.nombre, usuario.apellido, usuario.telefono, usuario.correo, clave, usuario.rol, estado]
    );
    
    const idUsuarioInsertado = resultado.insertId;

    const [datosUsuario] = await conexion.execute(
      "SELECT * FROM usuario WHERE id = ?",
      [idUsuarioInsertado]
    );

    const opcionesEmail = {
      from: "responderechonexus@gmail.com", //Mismo correo usado en el .env
      to: usuario.correo,
      subject: "¡Bienvenido/a a Echo Nexus! 🆕",
      template: "newUser",
      context: {
        nombre: usuario.nombre,
        correo: usuario.correo,
        enlace :"http://echonexus.co/"
      },
    };

    enviarCorreo(opcionesEmail);
    conexion.release();
    
    return datosUsuario.length ? datosUsuario[0] : null;

  } catch (error) {
    // Verificar si el error es por campo único duplicado (correo)
    if (error.code === 'ER_DUP_ENTRY') {
      throw { statusCode: 409, message: "El correo ya se encuentra registrado" };
    }
    console.error("Error al crear usuario:", error);
    throw { statusCode: 500, message: "Error interno del servidor" };
  }
};

export const actualizarUsuarioServicio = async (usuarioUpdate, id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.query(
    "UPDATE usuario SET ? WHERE id = ?",
    [usuarioUpdate, id]
  );
  const usuarioActualizado = await obtenerUsuarioServicio(id);
  conexion.release()
  return usuarioActualizado;
};

export const obtenerClientesServicio = async () => {
  const conexion = await conexionBD();
  const [clientes, campos] = await conexion.execute(
    "SELECT id,nombre,apellido,correo FROM usuario WHERE rol=?",
    ["Cliente"]
  );
  conexion.release()
  return clientes;
};

export const usuarioAdquierePaquete = async (paquete) => {
  const conexion = await conexionBD();
  const fechaActual = obtenerFechaActual();
  const fechaFinalizacion = sumarFechaActual(paquete.diasVigencia);
  const [resultado] = await conexion.execute(
    "INSERT INTO usuario_paquete(fecha_inicio, fecha_finalizacion, usuario_fk, paquete_fk) VALUES (?,?,?,?)",
    [fechaActual, fechaFinalizacion, paquete.usuario, paquete.id]
  );
  conexion.release();
  return resultado;
};

export const consultarPaqueteUsuario = async (id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.execute("SELECT p.id, p.nombre AS nombre, p.descripcion, p.limite_canciones, p.limite_promociones, p.limite_jingles, p.numero_enlaces, p.precio_paquete, p.precio_cancion, p.precio_jingle, p.precio_promo, p.fecha_inicio, p.fecha_fin, u.nombre AS nombre_usuario, u.apellido AS apellido_usuario, e.nombre AS nombre_etiqueta, p.medio_pago, p.estado_pago, p.suscripcionId, p.etiqueta_fk FROM paquete p JOIN usuario u ON p.usuario_fk = u.id  JOIN etiqueta e ON p.etiqueta_fk = e.id WHERE u.id = ?",
    [id]);
  conexion.release();
  return resultado;
};

export const consultarEnlacesUsuario = async (id) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.execute("SELECT p.id, e.id AS enlaceId, CONCAT(p.nombre, ' ', e.nombre_enlace) AS nombre FROM paquete p JOIN enlace e ON e.paquete_id= p.id JOIN usuario u ON p.usuario_fk=u.id WHERE u.id = ?",
    [id]);
  conexion.release();
  return resultado;
};


export const incrementarNumeroSesion = async (idUsuario) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.execute("UPDATE usuario SET numero_sesion = numero_sesion + 1 WHERE id = ?", [idUsuario]);
  conexion.release()
  return resultado;
}

export const cambiarClaveUsuario = async (req, res) => {
  const { id } = req.params;
  const { claveActual, nuevaClave } = req.body;
  try {
    const usuario = await obtenerUsuarioServicio(id);

    const claveValida = await verificarClave(claveActual, usuario.clave);
    if (!claveValida) {
      return res.status(400).json({ mensaje: "La clave actual es incorrecta" });
    }
    const claveEncriptada = await encriptarClave(nuevaClave);

    await cambiarClaveUsuarioServicio(id, claveEncriptada);

    if (usuario.primer_cambio_clave === 0) {
      await actualizarUsuarioServicio({ primer_cambio_clave: 1 }, id);
    }

    return res.json({ mensaje: "Clave cambiada exitosamente" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ mensaje: "Error al cambiar la clave del usuario" });
  }
};

export const cambiarClaveUsuarioServicio = async (id, nuevaClave) => {
  const conexion = await conexionBD();
  await conexion.query("UPDATE usuario SET clave = ? WHERE id = ?", [nuevaClave, id]);
  conexion.release()
};

export const actualizarAvatarServicio = async (idUsuario, nombreArchivo) => {
  try {
    const conexion = await conexionBD();

    await conexion.query(
      "UPDATE usuario SET foto = ? WHERE id = ?",
      [nombreArchivo, idUsuario]
    );
    conexion.release();
  } catch (error) {
    console.error("Error al actualizar la foto de perfil:", error);
    throw error;
  }
};

export const actualizarEstadoUsuarioServicio = async (idUsuario, estado) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.execute("UPDATE usuario SET estado = ? WHERE id=?", [estado, idUsuario]);
  conexion.release()
  return resultado;
}

export const asignarAdministradorAClienteServicio = async (idAdministrador, idCliente) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.execute("UPDATE usuario SET administrador_asignado = ? WHERE id = ?", [idAdministrador, idCliente]);
  conexion.release()
  return resultado;
}

export const actualizarEpaycoCId = async (idUsuario, customerId, tokenId) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.execute(
    "UPDATE usuario SET customerId = ?, tokenId = ? WHERE id = ?", 
    [customerId, tokenId, idUsuario]
  );
  conexion.release();
  return resultado;
};



