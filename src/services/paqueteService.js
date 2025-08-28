import { response } from "express";
import { conexionBD } from "../config/conexion.js";
import { enviarCorreo } from "./emailServide.js";
import { ePaycoService } from "./epaycoService.js";

export const listarPaquetesServicio = async () => {
    const conexion = await conexionBD();
    const [paquetes, campos] = await conexion.query("SELECT paquete.id, paquete.nombre, paquete.descripcion, paquete.limite_canciones, paquete.uso_plataforma, etiqueta.nombre AS nombre_etiqueta,precio_jingle, precio_promo, fecha_inicio, fecha_fin, usuario_fk AS userId, usuario.nombre AS nombre_usuario, usuario.apellido AS apellido_usuario FROM paquete INNER JOIN etiqueta ON etiqueta.id = paquete.etiqueta_fk INNER JOIN usuario ON usuario.id = paquete.usuario_fk WHERE paquete.id <> 1  -- Excluir lr.id = 1");
    conexion.release();
    return paquetes;
}

export const registrarPaqueteServicio = async (paquete) => {
       
    const conexion = await conexionBD();
    try {
        await conexion.beginTransaction();

        // Ajustar las fechas si el paquete tiene etiqueta_fk = 1
        let fechaInicio = null;
        let fechaFin = null;

        if (paquete.etiqueta === "1") { // Verifica si es etiqueta_fk=1
            const ahora = new Date();
            fechaInicio = new Date(ahora.setHours(12, 0, 0, 0)); // Fecha actual a las 12:00 PM
            fechaFin = new Date(ahora.getTime() + 7 * 24 * 60 * 60 * 1000); // Suma 7 días
            fechaFin.setHours(19, 0, 0, 0); // Ajusta la hora a las 7:00 PM
            console.log(fechaInicio, fechaFin);
            
        }

        // Primer INSERT en la tabla paquete
        const [resultadoPaquete] = await conexion.execute(
            "INSERT INTO paquete(nombre, descripcion, limite_canciones, limite_promociones, limite_jingles, numero_enlaces, precio_paquete, precio_jingle, precio_promo, etiqueta_fk, usuario_fk, estado_pago, uso_plataforma, vendedor_FK, fecha_inicio, fecha_fin) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            [
                paquete.nombre,
                paquete.descripcion,
                paquete.numeroCanciones,
                paquete.numeroPromociones,
                paquete.numeroJingles,
                paquete.numeroEnlaces,
                paquete.precio,
                Number(paquete.precio_jingle),
                Number(paquete.precio_promo),
                paquete.etiqueta,
                paquete.usuarioId,
                "Pendiente",
                paquete.uso_plataforma,
                paquete.vendedorId,
                fechaInicio, // Fecha de inicio asignada si aplica
                fechaFin // Fecha de fin asignada si aplica
            ]
        );

        const paqueteId = resultadoPaquete.insertId;
        console.log("Paquete ID:", paqueteId);
        console.log("Filas afectadas en paquete:", resultadoPaquete.affectedRows);

        // Insertar tantos enlaces como 'numero_enlaces' indique
        let resultadosEnlace = [];
        let totalFilasAfectadasEnlaces = 0;
        for (let i = 0; i < paquete.numeroEnlaces; i++) {
            const [resultadoEnlace] = await conexion.execute(
                "INSERT INTO enlace(paquete_id) VALUES (?)",
                [paqueteId]
            );
            resultadosEnlace.push(resultadoEnlace);
            totalFilasAfectadasEnlaces += resultadoEnlace.affectedRows;
            const enlaceId = resultadoEnlace.insertId;
            console.log(enlaceId);
        
            // Insertar lista de reproducción asociada al paquete
            const nombreLista = `Lista Canciones Enlace No. ${enlaceId}`;
            const [resultadoLista] = await conexion.execute(
                "INSERT INTO lista_reproduccion (nombre, usuario_fk, descripcion, enlace_fk) VALUES (?, ?, ?, ?)",
                [nombreLista, paquete.usuarioId, '', enlaceId]
            );
        
            console.log("Lista de reproducción ID:", resultadoLista.insertId);
        
            // Crear las listas por día
            const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
            let resultadosListasPromocionales = [];
            for (const dia of dias) {
                const [resultadoListaPromocional] = await conexion.execute(
                    "INSERT INTO lista_promocionales (nombre, enlace_fk, minutos, canciones) VALUES (?, ?, ?, ?)",
                    [`${dia}`, enlaceId, 5, 5]
                );
                resultadosListasPromocionales.push({
                    dia,
                    id: resultadoListaPromocional.insertId,
                    affectedRows: resultadoListaPromocional.affectedRows
                });
            }
            console.log("Listas promocionales creadas para el enlace ID:", enlaceId);
        }

        // Confirmar la transacción si todo es exitoso
        await conexion.commit();
        conexion.release();

        const obtenerRespuesta = await obtenerPaquetePorId(paqueteId);
        console.log(obtenerRespuesta);

        const year = new Date().getFullYear();
        const opcionesEmail = {
            from: "responderechonexus@gmail.com", // Correo del sistema
            to: obtenerRespuesta.correo, // Correo del usuario
            subject: "¡Hemos generado un nuevo paquete para ti! 🆕",
            template: "newPackage",
            context: {
                descripcion: `
                    <ul>
                        <li><strong>Número de Canciones:</strong> ${obtenerRespuesta.limite_canciones}</li>
                        <li><strong>Número de Enlaces:</strong> ${obtenerRespuesta.numero_enlaces}</li>
                        <li><strong>Número de Jingles:</strong> ${obtenerRespuesta.limite_jingles}</li>
                        <li><strong>Número de Promociones:</strong> ${obtenerRespuesta.limite_promociones}</li>
                    </ul>
                    <p>
                        <strong>Valor del paquete:</strong> ${obtenerRespuesta.precio_paquete}<br> 
                        <strong>Uso Mensual de Plataforma :</strong> ${obtenerRespuesta.uso_plataforma}.
                    </p>
                `,
                usuario: obtenerRespuesta.nombre_usuario,
                year: year,
                enlace: "http://echonexus.co/"
            },
        };

        enviarCorreo(opcionesEmail);

        const notificacion = {
            nombre: `Hemos generado el paquete ${obtenerRespuesta.nombre}`,
            mensaje: `Nos complace informarte que hemos creado un nuevo paquete en tu cuenta, listo para ser activado`,
            tipo: "Paquete",
            paquete_fk: obtenerRespuesta.userId
        };
        await ePaycoService.addNotificacionService(notificacion);

        return {
            resultadoPaquete: {
                id: paqueteId,
                affectedRows: resultadoPaquete.affectedRows
            }
        };
    } catch (error) {
        // Revertir la transacción en caso de error
        await conexion.rollback();
        conexion.release();
        console.error("Error en la transacción:", error);
        throw error;
    }
};

export const obtenerPaquetePorId = async (id) => {
    const conexion = await conexionBD();
    const [paquete] = await conexion.query(`SELECT 
    paquete.id AS idpaquete, 
    paquete.nombre, 
    paquete.descripcion, 
    comprador.correo AS correo, 
    comprador.nombre AS nombre_usuario, 
    comprador.apellido AS apellido_usuario, 
    paquete.limite_canciones, 
    paquete.limite_promociones, 
    paquete.limite_jingles, 
    paquete.numero_enlaces, 
    paquete.precio_paquete,
    paquete.uso_plataforma, 
    paquete.precio_jingle, 
    paquete.precio_promo, 
    paquete.usuario_fk AS userId, 
    etiqueta.nombre AS nombre_etiqueta, 
    etiqueta.id AS id_etiqueta, 
    paquete.fecha_inicio, 
    paquete.fecha_fin, 
    paquete.medio_pago, 
    paquete.estado_pago, 
    empresa.nombre AS empresa, 
    vendedor.nombre AS nombre_vendedor, 
    vendedor.correo AS correo_vendedor,
    paquete.vendedor_fk AS vendedorId
FROM 
    paquete
INNER JOIN 
    etiqueta ON etiqueta.id = paquete.etiqueta_fk
INNER JOIN 
    usuario AS comprador ON comprador.id = paquete.usuario_fk
LEFT JOIN 
    empresa ON empresa.usuario_fk = comprador.id
INNER JOIN 
    usuario AS vendedor ON vendedor.id = paquete.vendedor_fk
WHERE 
    paquete.id = ?`, [id]);
    conexion.release();
    console.log(paquete);

    return paquete[0];
}

export const obtenerUsuariosPaquetePorIdServicio = async (id) => {
    const conexion = await conexionBD();
    const [usuarios] = await conexion.query("SELECT usuario.id, usuario.nombre, usuario.apellido FROM usuario INNER JOIN usuario_paquete ON usuario_paquete.usuario_fk = usuario.id WHERE usuario_paquete.paquete_fk = ?", [id]);
    conexion.release();
    return usuarios;
}

export const updateMedioPagoService = async (paqueteId, medioPago) => {
    const conexion = await conexionBD();
    try {
        // Inicia la transacción
        await conexion.beginTransaction();

        // Actualiza el campo medio_pago en la tabla paquete
        const [resultado] = await conexion.execute(
            "UPDATE paquete SET medio_pago = ? WHERE id = ?",
            [medioPago, paqueteId]
        );

        // Confirma la transacción
        await conexion.commit();

        console.log(`Medio de pago actualizado para el paquete con ID ${paqueteId}. Filas afectadas: ${resultado.affectedRows}`);
        conexion.release();

        return {
            paqueteId,
            affectedRows: resultado.affectedRows,
            medioPago
        };
    } catch (error) {
        // En caso de error, realiza un rollback
        await conexion.rollback();
        conexion.release();
        console.error("Error al actualizar el medio de pago:", error);
        throw error;
    }
};

export const updateEstadoPagoService = async (paqueteId, estado_pago, fecha_inicio, fecha_fin, ref_pago, medio_pago) => {

    const conexion = await conexionBD();
    //console.log("Los datos preparados son ",paqueteId,estado_pago,fecha_inicio,fecha_fin);
    try {
        // Inicia la transacción
        await conexion.beginTransaction();

        // Actualiza los campos en la tabla paquete
        const sqlUpdate = `
            UPDATE paquete 
            SET estado_pago = ?, fecha_inicio = ?, fecha_fin = ?, suscripcionId=?, medio_pago=?
            WHERE id = ?
        `;
        const [resultado] = await conexion.execute(sqlUpdate, [estado_pago, fecha_inicio, fecha_fin, ref_pago, medio_pago, paqueteId]);

        // Confirma la transacción
        await conexion.commit();

        console.log(`Estado de pago y fechas actualizadas para el paquete con ID ${paqueteId}. Filas afectadas: ${resultado.affectedRows}`);
        conexion.release();

        return {
            paqueteId,
            affectedRows: resultado.affectedRows,
            estado_pago,
            fecha_inicio,
            fecha_fin
        };
    } catch (error) {
        // En caso de error, realiza un rollback
        await conexion.rollback();
        conexion.release();
        console.error("Error al actualizar el estado de pago y fechas:", error);
        throw error;
    }
};

export const updateEstadoPagoServiceE = async (paqueteId, estado_pago, fecha_inicio, fecha_fin, suscripcionId) => {
    const conexion = await conexionBD();
    // console.log("Los datos preparados son ",paqueteId,estado_pago,fecha_inicio,fecha_fin,suscripcionId);
    try {
        // Inicia la transacción
        await conexion.beginTransaction();

        // Actualiza los campos en la tabla paquete
        const sqlUpdate = `
            UPDATE paquete 
            SET estado_pago = ?, fecha_inicio = ?, fecha_fin = ?, suscripcionId=?
            WHERE id = ?
        `;
        const [resultado] = await conexion.execute(sqlUpdate, [estado_pago, fecha_inicio, fecha_fin, suscripcionId, paqueteId]);

        // Confirma la transacción
        await conexion.commit();

        console.log(`Estado de pago y fechas actualizadas para el paquete con ID ${paqueteId}. Filas afectadas: ${resultado.affectedRows}`);
        conexion.release();

        return {
            paqueteId,
            affectedRows: resultado.affectedRows,
            estado_pago,
            fecha_inicio,
            fecha_fin,
            suscripcionId
        };
    } catch (error) {
        // En caso de error, realiza un rollback
        await conexion.rollback();
        conexion.release();
        console.error("Error al actualizar el estado de pago y fechas:", error);
        throw error;
    }
};

export const registrarPagoServicio = async (no_paquete, ref_pago, fecha_pago, monto_pago, medio_pago, estado_pago, tipo_pago) => {
    console.log("La data en registrar en pago");
    console.log(no_paquete, ref_pago, fecha_pago, monto_pago, medio_pago, estado_pago, tipo_pago);
    const conexion = await conexionBD();
    try {
        await conexion.beginTransaction();

        const [resultadoPago] = await conexion.execute(
            "INSERT INTO pago(no_paquete, ref_pago, fecha_pago, monto_pago, medio_pago, estado_pago,tipo_pago) VALUES (?,?,?,?,?,?,?)",
            [
                no_paquete,
                ref_pago,
                fecha_pago,
                monto_pago,
                medio_pago,
                estado_pago,
                tipo_pago
            ]
        );

        const pagoId = resultadoPago.insertId;
        console.log("Pago No. :", pagoId);
        console.log("Filas afectadas en pago:", resultadoPago.affectedRows);

        // Realizar commit de la transacción
        await conexion.commit();  // Esto asegura que la transacción se complete

    } catch (error) {
        // Revertir la transacción en caso de error
        await conexion.rollback();
        console.error("Error en la transacción:", error);
        throw error;
    } finally {
        conexion.release();
    }
};

export const obtenerPagosPaqueteService = async (id) => {
    const conexion = await conexionBD();
    const [pagos] = await conexion.query(`SELECT 
    paquete.suscripcionId, 
    pago.no_paquete, 
    pago.ref_pago, 
    pago.fecha_pago, 
    pago.monto_pago, 
    pago.medio_pago, 
    pago.estado_pago, 
    pago.tipo_pago,
    pago.id
FROM 
    pago 
LEFT JOIN 
    paquete 
ON 
    pago.no_paquete = paquete.id 
WHERE 
    paquete.usuario_fk = ?
    AND pago.tipo_pago != 'Pago Suscripción'`
        , [id]);
    conexion.release();
    return pagos;
}
export const updatePaqueteService = async (paquete_id, paquete) => {
    const conexion = await conexionBD();
    const {
        nombre,
        descripcion,
        numeroCanciones,
        numeroPromociones,
        numeroJingles,
        numeroEnlaces,
        precio,
        precio_jingle,
        precio_promo,
        etiqueta,
        uso_plataforma
    } = paquete;

    try {
        // Inicia la transacción
        await conexion.beginTransaction();

        // Actualiza los campos en la tabla paquete
        const sqlUpdate = `
            UPDATE paquete 
            SET 
                nombre = ?, 
                descripcion = ?, 
                limite_canciones = ?, 
                limite_promociones = ?, 
                limite_jingles = ?, 
                numero_enlaces = ?, 
                precio_paquete = ?, 
                precio_jingle = ?, 
                precio_promo = ?, 
                etiqueta_fk = ?, 
                estado_pago = ?, 
                uso_plataforma = ?
            WHERE id = ?
        `;
        const [resultado] = await conexion.execute(sqlUpdate, [
            nombre,
            descripcion,
            numeroCanciones,
            numeroPromociones,
            numeroJingles,
            numeroEnlaces,
            precio,
            precio_jingle,
            precio_promo,
            etiqueta,
            "Pendiente",
            uso_plataforma,
            paquete_id
        ]);

        // Confirma la transacción
        await conexion.commit();

        console.log(`Paquete con ID ${paquete_id} actualizado. Filas afectadas: ${resultado.affectedRows}`);
        conexion.release();

        return {
            paqueteId: paquete_id,
            affectedRows: resultado.affectedRows,
            success: true
        };
    } catch (error) {
        // En caso de error, realiza un rollback
        await conexion.rollback();
        conexion.release();
        console.error("Error al actualizar el paquete:", error);
        throw error;
    }
};

export const notificarAdminService = async (paqueteId) => {
    
    console.log("Llegamos a notificar al admin");
    console.log(paqueteId);
    
    const conexion = await conexionBD();
    try {
        await conexion.beginTransaction();

        const obtenerRespuesta = await obtenerPaquetePorId(paqueteId);
        console.log("La respuesta es");
        
        console.log(obtenerRespuesta);

        const year = new Date().getFullYear();
        const opcionesEmail = {
            from: "responderechonexus@gmail.com", // Correo del sistema
            to: obtenerRespuesta.correo_vendedor, // Correo del vendedor
            subject: `¡El usuario ${obtenerRespuesta.nombre_usuario} ${obtenerRespuesta.apellido_usuario} desea activar su paquete! 🆕`,
            template: "alertPackageActivate",
            context: {
                usuario: obtenerRespuesta.nombre_vendedor,
                year: year,
                enlace: "http://echonexus.co/"
            },
        };

        enviarCorreo(opcionesEmail);

        const notificacion = {
            nombre: `El usuario ${obtenerRespuesta.nombre_usuario} desea activar su paquete de prueba!`,
            mensaje: `Comunícate con el usuario ${obtenerRespuesta.nombre_usuario} para activar los servicios del paquete `,
            tipo: "Paquete",
            paquete_fk: obtenerRespuesta.vendedorId
        };
        const resultadoPaquete=await ePaycoService.addNotificacionService(notificacion);
        console.log(resultadoPaquete);
        
        return resultadoPaquete;
    } catch (error) {
        // Revertir la transacción en caso de error
        await conexion.rollback();
        conexion.release();
        console.error("Error en la transacción:", error);
        throw error;
    }
};







