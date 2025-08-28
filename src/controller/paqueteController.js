
import moment from 'moment-timezone';  // Importa moment-timezone usando ES6


import { listarPaquetesServicio, notificarAdminService, obtenerPagosPaqueteService, obtenerPaquetePorId, obtenerUsuariosPaquetePorIdServicio, registrarPagoServicio, registrarPaqueteServicio, updateEstadoPagoService, updateMedioPagoService, updatePaqueteService } from "../services/paqueteService.js"
import { ePaycoService } from '../services/epaycoService.js';

export const listarPaquetes = async (req, res) => {
    try {
        const response = await listarPaquetesServicio();
        res.json(response);
    } catch (error) {
        console.log(error);
        res.send(error)
    }
}
export const registrarPaquete = async (req, res) => {
    try {
        const paquete = req.body;
        const response = await registrarPaqueteServicio(paquete);

        // Envía una respuesta consistente al frontend
        res.status(201).json({
            success: true,
            message: "Paquete registrado exitosamente",
            data: response, // Incluye los datos relevantes para el frontend
        });
    } catch (error) {
        console.error("Error al registrar el paquete:", error);
        res.status(500).json({
            success: false,
            message: "Error al registrar el paquete",
            error: error.message,
        });
    }
};

export const paqueteId = async (req, res) => {
    try {
        const id = req.params.id;
        console.log("Llegamos aquí", id);
        const paquete = await obtenerPaquetePorId(id);
        
        res.json(paquete);
    } catch (error) {
        console.log(error);
        res.send(error);
    }
}

export const obtenerUsuariosPaquetePorId = async (req, res) => {
    try {
        const { id } = req.params;
        const usuariosPaquete = await obtenerUsuariosPaquetePorIdServicio(id);
        res.json(usuariosPaquete);
    } catch (error) {
        console.log(error);
        res.send(error);
    }
}

export const updateMedioPago = async (req, res) => {
    try {
        
        const paqueteId = req.params.id;
        const { metodoPago } = req.body;  
        // console.log("El id", paqueteId, "el método", metodoPago);

        if (!paqueteId || !metodoPago) {
            return res.status(400).json({ message: "Paquete ID y método de pago son requeridos" });
        }

        // Llamar al servicio para actualizar el método de pago
        const response = await updateMedioPagoService(paqueteId, metodoPago);

        res.json({
            message: "Medio de pago actualizado correctamente",
            data: response
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({
            message: "Error actualizando el medio de pago",
            error: error.message
        });
    }
};

export const updateEstadoPago = async (req, res) => {
    try {
        const paqueteId = req.params.id;
        const { monto, fechaPago } = req.body; // Extrae los datos necesarios del cuerpo de la solicitud

        if (!paqueteId || !monto || !fechaPago) {
            return res.status(400).json({
                message: "Todos los campos son requeridos (ID, monto, fecha de pago)"
            });
        }

        // Configurar la fecha de inicio y la fecha de fin
        const fechaInicio = moment(fechaPago).tz('America/Bogota').set({
            hour: 12,
            minute: 0,
            second: 0
        }).format('YYYY-MM-DD HH:mm:ss');

        const fechaFin = moment(fechaPago).tz('America/Bogota').add(1, 'months').set({
            hour: 23,
            minute: 59,
            second: 0
        }).format('YYYY-MM-DD HH:mm:ss');
        
        // Generar ref_pago con "E" seguido del paqueteId y la fecha sin separadores
        const fechaSinSeparadores = moment(fechaPago).format('YYYYMMDD');
        const ref_pago = `E${paqueteId}${fechaSinSeparadores}${Math.floor(1000 + Math.random() * 9000)}`;

        // Llamar al servicio para actualizar el estado del pago
        const response = await updateEstadoPagoService(paqueteId, 'Pagado', fechaInicio, fechaFin, ref_pago, "Efectivo");
        
        registrarPagoServicio(paqueteId,ref_pago,fechaInicio,monto,"Efectivo","Aprobado");


        res.json({
            message: "Estado de pago actualizado correctamente",
            data: response
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error actualizando el estado del pago",
            error: error.message
        });
    }
};
export const obtenerPagosPaquete = async (req, res) => {
    try {
        const { id } = req.params;
        const pagos = await obtenerPagosPaqueteService(id);
        res.json(pagos);
    } catch (error) {
        console.log(error);
        res.send(error);
    }
}

export const updatePaquete = async (req, res) => {
    try {
        const paqueteId = req.params.id; // ID del paquete a actualizar
        const paquete = req.body; // Recibe directamente el objeto paquete desde el cliente
        
        console.log("Datos recibidos del cliente:", paquete);

        // Llamar al servicio para actualizar el paquete
        const response = await updatePaqueteService(paqueteId, paquete);

        // Verifica si la actualización afectó filas
        if (response.affectedRows > 0) {
            res.json({
                success: true,
                message: "Paquete actualizado correctamente",
                data: response
            });
        } else {
            res.status(404).json({
                success: false,
                message: "No se encontró el paquete o no se realizaron cambios"
            });
        }
    } catch (error) {
        console.error("Error en el controlador updatePaquete:", error);
        res.status(500).json({
            success: false,
            message: "Error actualizando el paquete",
            error: error.message
        });
    }
};
export const verNotificaciones = async (req, res) => {
    try {
        const { id } = req.params;
        const pagos = await ePaycoService.verNotificacionesUser(id);
        res.json(pagos);
    } catch (error) {
        console.log(error);
        res.send(error);
    }
}
export const notificarPrueba = async (req, res) => {
    try {
        const paqueteId = req.params.id;
        const response = await notificarAdminService(paqueteId);

        console.log(response);
        // Envía una respuesta consistente al frontend
        res.status(201).json({
            success: true,
            message: "Se ha notitificado al administrador",
            data: response, // Incluye los datos relevantes para el frontend
        });
    } catch (error) {
        console.error("Error al enviar la notificación :", error);
        res.status(500).json({
            success: false,
            message: "Error al enviar la notificación",
            error: error.message,
        });
    }
};