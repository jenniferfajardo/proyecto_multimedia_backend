import ePaycoSDK from "epayco-sdk-node";
import { conexionBD } from "../config/conexion.js";
const ePayco = ePaycoSDK({
  apiKey: "1263ccf3170a90ec945f04e3696aba4b",
  privateKey: "416d9234dd21da082663ecccf7ef3940",
  lang: "ES",
  test: true,
});

export class ePaycoService {
  static async authenticate() {
    try {
      console.log("ePayco SDK Inicializado:", ePayco);
      return response;
    } catch (error) {
      console.error("Error en autenticación con ePayco SDK:", error);
      throw error;
    }
  }

  static async createCustomer(customerData) {
    //console.log(customerData);
    try {
      const customer = await ePayco.customers.create(customerData);
      //console.log('ePayco response:', customer.data);
      return customer;
    } catch (error) {
      console.error("Error creating customer:", error);
      throw error;
    }
  }

  static async tokenizeCard(cardData) {
    try {
      console.log("ePayco SDK Inicializado:", ePayco);
      console.log(cardData);
      const response = await ePayco.token.create(cardData);
      console.log("Token generado:", response);
      console.log("ePayco response:", response.data);
      return response;
    } catch (error) {
      console.error("ePayco error:", error);
      throw error;
    }
  }

  static async associateTokenToCustomer(customerId, tokenId) {
    try {
      const response = await ePayco.customers.addNewToken({
        customer_id: customerId,
        token_card: tokenId,
      });
      return response;
    } catch (error) {
      console.error("Error associating token to customer:", error);
      throw error;
    }
  }

  // Cambiar nombre del método y usar el correcto del SDK
  static async createPlan(planData) {
    console.log("Creando plan en ePayco:", planData);

    try {
        const response = await ePayco.plans.create(planData); // <-- usa plans
        console.log("Plan creado:", response);
        return response;
    } catch (error) {
        console.error('Error al crear el plan:', error);
        throw error;
    }
}


  static async createSubscription(subscriptionData) {
    console.log("Creando suscripción en ePayco:", subscriptionData);

    try {
      const response = await ePayco.subscriptions.create(subscriptionData);
      console.log("Suscripción creada:", response);
      return response;
    } catch (error) {
      console.error("Error al crear la suscripción:", error);
      throw error;
    }
  }

  // Nueva función para realizar pagos únicos
  static async charge(paymentData) {
    try {
      console.log("Procesando el pago único con los datos:", paymentData);
      const response = await ePayco.charge.create(paymentData);
      return response;
    } catch (error) {
      console.error("Error al procesar el pago único:", error);
      throw error;
    }
  }

  static async chargeSubscription(subscriptionChargeData) {
    console.log("Llega a activar la suscripción");

    console.log("Cargando suscripción con:", subscriptionChargeData);

    try {
      const response = await ePayco.subscriptions.charge(
        subscriptionChargeData
      );
      //console.log('Suscripción activada:', response.data);
      return response;
    } catch (error) {
      console.error("Error al activar la suscripción:", error);
      if (error.response) {
        console.error("Error:", JSON.stringify(error, null, 2));
      }
      throw error;
    }
  }

  // Función para eliminar información de un cliente
  static async deleteCustomerInfo(deleteInfo) {
    try {
      const response = await ePayco.customers.delete({
        franchise: deleteInfo.franchise,
        mask: deleteInfo.mask,
        customer_id: deleteInfo.customer_id,
      });
      console.log("Cliente eliminado con éxito:", response);
      return response;
    } catch (error) {
      console.error("Error al eliminar la información del cliente:", error);
      throw error;
    }
  }
  //obtener todos los clientes
  static async getCustomerSubscriptions(customerId) {
    try {
      const response = await ePayco.customers.get(customerId);
      console.log("Tarejtas del cliente:", response.data);
      return response;
    } catch (error) {
      console.error("Error al obtener tarjetas del cliente:", error);
      throw error;
    }
  }

  //Obtener la info de un Cliente
  static async getCustomerId(customerId) {
    try {
      const response = await ePayco.customers.get(customerId);
      //console.log('Suscripciones del cliente:', response.data);
      return response;
    } catch (error) {
      console.error("Error al obtener suscripciones del cliente:", error);
      throw error;
    }
  }

  //Obtener Suscripciones del cliente
  static async getSubscriptionById(subscriptionId) {
    try {
      const response = await ePayco.subscriptions.get(subscriptionId);
      console.log("Datos de la suscripción:", response);
      return response;
    } catch (error) {
      console.error("Error al obtener los datos de la suscripción:", error);
      throw error;
    }
  }

  static async getSubscriptionTransactions(transaccionId) {
    try {
      const response = await ePayco.charge.get(transaccionId);
      console.log("Transacciones para la suscripción:", response);
      return response;
    } catch (error) {
      console.error(
        "Error al obtener las transacciones de la suscripción:",
        error
      );
      throw error;
    }
  }

  static async cancelSubscription(subscriptionId) {
    try {
      const response = await ePayco.subscriptions.cancel(subscriptionId);
      console.log("Suscripción cancelada:", response);
      return response;
    } catch (error) {
      console.error("Error al cancelar la suscripción:", error);
      throw error;
    }
  }

  static async procesarPagoEpaycoService(datosPago) {
    const conexion = await conexionBD();
    console.log("Datos recibidos de ePayco:", datosPago);

    try {
      // Inicia una transacción para garantizar la integridad de los datos
      await conexion.beginTransaction();

      // Extraer los datos relevantes del objeto `datosPago`
      const {
        x_ref_payco: ref_pago, // Referencia del pago de ePayco
        x_fecha_transaccion: fecha_pago, // Fecha del pago
        x_amount: monto_pago, // Monto pagado
        x_medio_pago: medio_pago, // Medio de pago usado (puede ser x_cardnumber o otro)
        x_transaction_state: estado_pago, // Estado del pago (e.g., aprobado, rechazado)
        x_description, // Descripción del paquete
      } = datosPago;

      const suscripcionId = parseInt(x_description?.slice(-1), 10);

      if (!ref_pago || !suscripcionId) {
        throw new Error("Faltan datos obligatorios para procesar el pago.");
      }

      // Verificar si el pago ya existe en la base de datos
      const [pagoExistente] = await conexion.query(
        `SELECT * FROM pago WHERE ref_pago = ?`,
        [ref_pago]
      );

      if (pagoExistente.length > 0) {
        throw new Error("El pago ya existe en el sistema.");
      }

      // Insertar el nuevo pago en la tabla `pago`
      const [resultadoPago] = await conexion.execute(
        `INSERT INTO pago(
                no_paquete, 
                ref_pago, 
                fecha_pago, 
                monto_pago, 
                medio_pago, 
                estado_pago, 
                tipo_pago
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          suscripcionId, // Asociar el pago al ID de la suscripción
          ref_pago,
          fecha_pago,
          monto_pago,
          "Epayco",
          estado_pago,
          "Pago suscripción",
        ]
      );

      console.log(`Pago registrado con éxito. ID: ${resultadoPago.insertId}`);

      // Actualizar el estado del paquete relacionado si el pago fue aprobado
      if (estado_pago === "Aceptada") {
        const fechaActual = new Date(fecha_pago)
          .toISOString()
          .slice(0, 19)
          .replace("T", " "); // Formato MySQL
        console.log(fechaActual);

        const fechaInicio = new Date(fecha_pago);
        console.log(fechaInicio);

        const fechaFin = new Date(fechaInicio);
        console.log(fechaFin);

        fechaFin.setMonth(fechaFin.getMonth() + 1);

        // Evitar problemas con meses que no tienen 31 días
        if (fechaFin.getDate() < fechaInicio.getDate()) {
          fechaFin.setDate(0); // Ajustar al último día del mes
        }

        const fechaFinMysql = fechaFin
          .toISOString()
          .slice(0, 19)
          .replace("T", " "); // Formato MySQL
        console.log(fechaFinMysql);

        const query = `
    UPDATE paquete 
    SET estado_pago = '${"Pagado"}', 
        fecha_inicio = '${fechaActual}', 
        fecha_fin = '${fechaFinMysql}' 
    WHERE suscripcionId = '${suscripcionId}'
`;

        console.log("Consulta SQL a ejecutar:", query);

        const [resultadoActualizacion] = await conexion.execute(
          `UPDATE paquete 
     SET estado_pago = ?, fecha_inicio = ?, fecha_fin = ? 
     WHERE id = ?`,
          ["Pagado", fechaActual, fechaFinMysql, suscripcionId]
        );

        console.log(
          `Estado del paquete actualizado. Filas afectadas: ${resultadoActualizacion.affectedRows}`
        );
      }

      // Confirmar la transacción
      await conexion.commit();

      return {
        mensaje: "Pago procesado con éxito.",
        idPago: resultadoPago.insertId,
      };
    } catch (error) {
      // Revertir la transacción en caso de error
      await conexion.rollback();
      console.error("Error al procesar el pago de ePayco:", error);
      throw error;
    } finally {
      conexion.release();
    }
  }

  static async addNotificacionService(data) {
    const conexion = await conexionBD();

    try {
      // Inicia una transacción para garantizar la integridad de los datos
      await conexion.beginTransaction();

      // Verifica y extrae los datos del objeto `data`
      const { nombre, mensaje, tipo, paquete_fk } = data;

      // Genera la fecha actual en formato ISO
      const fechaActual = new Date();
      const fechaMySQL = fechaActual
        .toISOString()
        .slice(0, 19)
        .replace("T", " ");

      console.log("Datos de la notificación recibidos:", {
        fecha: fechaMySQL,
        nombre,
        mensaje,
        tipo,
        paquete_fk,
      });

      // Insertar los datos en la tabla `notificacion`
      const [notificacion] = await conexion.execute(
        `INSERT INTO notificaciones (
               fecha, nombre, mensaje, tipo, usuario_fk
            ) VALUES (?, ?, ?, ?, ?)`,
        [
          fechaMySQL, // Asigna la fecha actual
          nombre,
          mensaje,
          tipo,
          paquete_fk,
        ]
      );

      console.log(
        `Notificación registrada exitosamente con ID: ${notificacion.insertId}`
      );

      // Confirma la transacción
      await conexion.commit();
    } catch (error) {
      // Revertir la transacción en caso de error
      await conexion.rollback();
      console.error("Error al generar la notificación:", error);
      throw error;
    } finally {
      conexion.release();
    }
  }

  static async marcarNotificacionesLeidas(id) {
    try {
      const conexion = await conexionBD(); // Establecer conexión
      const query = "UPDATE notificaciones SET leido = 1 WHERE id = ?";
      const [result] = await conexion.query(query, [id]); // Ejecutar la consulta
      conexion.release(); // Liberar la conexión
      console.log(`Se ha marcado como leída la notificación: ${id}`);
      return result; // Retornar el resultado de la consulta
    } catch (error) {
      console.error("Error al marcar la notificación como leída:", error);
      throw error; // Manejo de errores
    }
  }

  static async verNotificacionesUser(id) {
    const conexion = await conexionBD();
    const [notificaciones] = await conexion.query(
      " SELECT * FROM notificaciones WHERE usuario_fk= ? ORDER BY id DESC",
      [id]
    );
    conexion.release();
    //console.log(notificaciones);
    return notificaciones;
  }

  static async verNotificaciones() {
    const conexion = await conexionBD();
    const [notificaciones] = await conexion.query(
      " SELECT * FROM notificaciones ORDER BY id DESC"
    );
    conexion.release();
    console.log(notificaciones);
    return notificaciones;
  }
}
