import { enviarCorreo } from "../services/emailServide.js";
import { ePaycoService } from "../services/epaycoService.js";
import {
  obtenerPaquetePorId,
  registrarPagoServicio,
  updateEstadoPagoServiceE,
} from "../services/paqueteService.js";
import { actualizarEpaycoCId } from "../services/usuarioService.js";

export const testAuth = async (req, res) => {
  try {
    const token = await ePaycoService.authenticate();
    res.json({ success: true, token });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
export async function createSubscription(req, res) {
  try {
    const subscriptionData = {
      id_plan: req.body.id_plan,
      customer: req.body.customer,
      token_card: req.body.token_card,
      doc_type: req.body.doc_type,
      doc_number: req.body.doc_number,
      ip: req.body.ip,
    };

    const subscription = await ePaycoService.createSubscription(
      subscriptionData
    );
    res.json(subscription);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function getCustomerId(req, res) {
  console.log("Entramos al getCustomer");

  try {
    const customerId = await ePaycoService.getAllCustomers();

    console.log("A ver si aqupi");
    console.log(customerId);
  } catch (error) {
    console.error("Error al obtener el ID del cliente:", error);
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function chargeSubscription(req, res) {
  const subscriptionChargeData = {
    id_plan: req.body.id_plan, // Asegúrate de que estos campos sean los requeridos por ePayco
    customer: req.body.customer_id,
    token_card: req.body.token_card,
    doc_type: req.body.doc_type,
    doc_number: req.body.doc_number,
  };

  try {
    const response = await ePaycoService.chargeSubscription(
      subscriptionChargeData
    );
    res.json({
      success: true,
      message: "Suscripción cargada con éxito",
      data: response,
    });
  } catch (error) {
    console.error("Error al cargar la suscripción:", error);
    res.status(500).json({
      success: false,
      message: "Error al cargar la suscripción",
      error: error.message,
    });
  }
}

export async function deleteCustomer(req, res) {
  console.log("Donde estoy");
  console.log(req.body);

  try {
    const deleteInfo = {
      franchise: req.body.franchise,
      mask: req.body.mask,
      customer_id: req.body.customer_id,
    };

    const result = await ePaycoService.deleteCustomerInfo(deleteInfo);
    res.json({
      message: "Cliente eliminado con éxito",
      data: result,
    });
  } catch (error) {
    console.error("Error al eliminar cliente:", error);
    res.status(500).json({ error: error.message });
  }
}

function mapEpaycoError(code) {
  const errorMap = {
    E001: "Fondos insuficientes",
    E002: "Tarjeta expirada",
    E003: "Tarjeta rechazada",
    E004: "Error de conexión con el banco",
    E005: "Transacción duplicada",
    E006: "Límite de crédito alcanzado",
    E007: "Tarjeta no permitida para esta transacción",
    E015: "Monto máximo superado",
    // Agrega más códigos según la documentación de ePayco
    "Error desconocido": "Ocurrió un error desconocido, verifica los datos.",
  };

  return errorMap[code] || "Error desconocido";
}


export const procesarPago = async (req, res) => {
  try {
    const {
      token_card,
      customer_id,
      doc_type,
      doc_number,
      nombre,
      apellido,
      correo,
      telefono,
      paqueteId,
      plan_amount,
      ip,
      tipo,
      planId, // si es suscripción
    } = req.body;

    if (customer_id) {
      // ========================================
      // CASO: SUSCRIPCIÓN
      // ========================================
      console.log("Procesando SUSCRIPCIÓN...");

      const subscription = await ePaycoService.createSubscription({
        id_plan: planId,
        customer: customer_id,
        token_card,
        doc_type,
        doc_number,
        url_confirmation: "https://TU_API/webhook/epayco",
        method_confirmation: "POST",
      });

      return res.json({
        success: true,
        message: "Suscripción creada con éxito",
        data: subscription,
      });

    } else {
      // ========================================
      // CASO: PAGO ÚNICO
      // ========================================
      console.log("Procesando PAGO ÚNICO...");

      const charge = await ePaycoService.charge({
        token_card,
        doc_type,
        doc_number,
        name: nombre,
        last_name: apellido,
        email: correo,
        city: "Bogotá",
        address: "Dirección Genérica",
        phone: telefono,
        bill: "FACT-" + Date.now(),
        description: tipo || `Pago paquete ${paqueteId}`,
        value: plan_amount,
        tax: "0",
        tax_base: plan_amount,
        currency: "COP",
        dues: 1,
        ip: ip || "190.000.000.000",
      });

      return res.json({
        success: true,
        message: "Pago único realizado con éxito",
        data: charge,
      });
    }
  } catch (error) {
    console.error("Error en el proceso de pago:", error);
    return res.status(500).json({
      success: false,
      message: "Error procesando el pago",
      error: error.message,
    });
  }
};


export async function tokenizeCard(req, res) {
  try {
    const {
      card_number,
      exp_year,
      exp_month,
      cvc,
      nombre,
      apellido,
      correo,
      telefono,
      paqueteId,
      userId,
      doc_type,
      doc_number,
      ip,
      pay_amount,    // monto mensual de la suscripción
      plan_amount,   // monto de pago único (activación)
      plan_name,
    } = req.body;

    console.log("Iniciando tokenización de tarjeta...", pay_amount);

    // Paso 1: Tokenizar tarjeta
    const tokenResponse = await ePaycoService.tokenizeCard({
      "card[number]": card_number,
      "card[exp_year]": exp_year,
      "card[exp_month]": exp_month,
      "card[cvc]": cvc,
    });

    if (!tokenResponse || !tokenResponse.id) {
      throw new Error("Error al tokenizar la tarjeta");
    }
    const tokenId = tokenResponse.id;
    console.log("Tokenización exitosa, tokenId:", tokenId);

    // Paso 2: Crear cliente
    console.log("Creando cliente...");
    const customerResponse = await ePaycoService.createCustomer({
      token_card: tokenId,
      name: nombre,
      last_name: apellido,
      email: correo,
      phone: telefono,
      default: true,
    });

    if (!customerResponse || !customerResponse.data.customerId) {
      throw new Error("Error al crear el cliente en ePayco");
    }
    const customerId = customerResponse.data.customerId;
    console.log("Cliente creado exitosamente, customerId:", customerId);

    // Guardar cliente en tu DB
    await actualizarEpaycoCId(userId, customerId, tokenId);

    // Paso 3: Pago único inicial (activación)
    console.log("Realizando el pago único...");
    const totalAmount = parseFloat(plan_amount);
    const baseAmount = parseFloat((totalAmount / 1.19).toFixed(2));
    const tax = parseFloat((totalAmount - baseAmount).toFixed(2));

    const paymentResponse = await ePaycoService.charge({
      token_card: tokenId,
      customer_id: customerId,
      doc_type,
      doc_number,
      name: nombre,
      last_name: apellido,
      email: correo,
      city: "Bogotá",
      address: "Dirección Genérica",
      phone: telefono,
      bill: `PRE-${Date.now()}`,
      description: `Pago único paquete ${paqueteId}`,
      value: totalAmount,
      tax,
      tax_base: baseAmount,
      currency: "COP",
      ip: ip || "190.000.000.000",
      use_default_card_customer: true,
    });

    if (!paymentResponse || paymentResponse.data.estado !== "Aceptada") {
      const errorMessage =
        paymentResponse?.data?.cc_network_response?.message ||
        "Respuesta desconocida";
      return res.status(400).json({
        success: false,
        message: `Error en el pago único: ${errorMessage}`,
      });
    }

    console.log("Pago único exitoso:", paymentResponse.data);

    // Registrar el pago único en tu DB
    await registrarPagoServicio(
      paqueteId,
      paymentResponse.data.ref_payco,
      new Date(),
      totalAmount,
      "Epayco",
      "Aceptada",
      "Pago Paquete"
    );

    // Paso 4: Crear (o reutilizar) plan de suscripción
    console.log("Creando plan de suscripción...");
    const planResponse = await ePaycoService.createPlan({
      id_plan: `PLAN-${paqueteId}`, // mismo plan para el paquete
      name: plan_name,
      description: `Plan para paquete ${paqueteId}`,
      amount: parseFloat(pay_amount).toFixed(2), // monto mensual
      currency: "COP",
      interval: "month",
      interval_count: 1,
      trial_days: 0,
    });

    if (!planResponse || !planResponse.id_plan) {
      throw new Error("Error al crear el plan en Epayco");
    }
    const planId = planResponse.id_plan;
    console.log("Plan creado/reutilizado:", planId);

    // Paso 5: Crear suscripción
    const webhookUrl =
      "http://51.222.28.61:3300/api/v1/subscriptions/webhook/epayco";

    console.log("Creando suscripción...");
    const subscriptionResponse = await ePaycoService.createSubscription({
      id_plan: planId,
      customer: customerId,
      token_card: tokenId,
      doc_type,
      doc_number,
      url_confirmation: webhookUrl,
      method_confirmation: "POST",
    });

    if (!subscriptionResponse || !subscriptionResponse.id) {
      throw new Error("Error al crear la suscripción en Epayco");
    }
    const subscriptionId = subscriptionResponse.id;
    console.log("Suscripción creada:", subscriptionId);

    // Paso 6: Cobrar la primera cuota de la suscripción
    console.log("Activando suscripción...");
    const chargeResponse = await ePaycoService.chargeSubscription({
      id_plan: planId,
      customer: customerId,
      token_card: tokenId,
      doc_type,
      doc_number,
    });

    console.log("Suscripción activada:", chargeResponse);

    // Guardar suscripción en DB
    const mysqlStartDate = new Date(chargeResponse.periodStart)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");
    const mysqlEndDate = new Date(chargeResponse.periodEnd)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");

    await updateEstadoPagoServiceE(
      paqueteId,
      "Pagado",
      mysqlStartDate,
      mysqlEndDate,
      subscriptionId
    );

    // 📧 Notificar usuario
    const obtenerRespuesta = await obtenerPaquetePorId(paqueteId);
    const fechaFinFormateada = new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date(obtenerRespuesta.fecha_fin));

    enviarCorreo({
      from: "responderechonexus@gmail.com",
      to: obtenerRespuesta.correo,
      subject: "¡Tu paquete ha sido activado con éxito! 🆕",
      template: "payPackage",
      context: {
        descripcion: `
          <ul>
            <li><strong>Precio del paquete:</strong> ${obtenerRespuesta.precio_paquete}</li>
            <li><strong>Uso de Plataforma:</strong> ${obtenerRespuesta.uso_plataforma}</li>
          </ul>
          <strong>Recuerda</strong> que este valor se descontará de forma mensual a partir del ${fechaFinFormateada}
        `,
        usuario: obtenerRespuesta.nombre_usuario,
        year: new Date().getFullYear(),
        enlace: "http://echonexus.co/",
      },
    });

    // Notificaciones
    await ePaycoService.addNotificacionService({
      nombre: "¡Tu paquete ha sido activado con éxito!",
      mensaje: `El paquete ${obtenerRespuesta.nombre} ya se encuentra activo.`,
      tipo: "Paquete",
      paquete_fk: obtenerRespuesta.userId,
    });

    await ePaycoService.addNotificacionService({
      nombre: `El usuario ${obtenerRespuesta.nombre_usuario} ha activado el paquete`,
      mensaje: `El paquete ${obtenerRespuesta.nombre} ya se encuentra activo.`,
      tipo: "Paquete",
      paquete_fk: obtenerRespuesta.vendedorId,
    });

    // Respuesta final
    res.json({
      success: true,
      message: "Suscripción creada y activada con éxito",
      data: chargeResponse,
    });
  } catch (error) {
    console.error("Error en el proceso:", error);
    res.status(500).json({
      success: false,
      message: "Hubo un problema durante el proceso.",
      error: error.message,
    });
  }
}

export async function getCustomerSubscriptions(req, res) {
  try {
    console.log("entrando a getCustomerSubscriptions");
    const customerId = req.params.customerId; // o req.query.customerId si prefieres recibirlo como query param
    console.log(customerId);

    const subscriptions = await ePaycoService.getCustomerSubscriptions(
      customerId
    );
    res.json({
      success: true,
      subscriptions: subscriptions.data,
    });
  } catch (error) {
    console.error("Error al obtener suscripciones del cliente:", error);
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function getSubscriptionById(req, res) {
  try {
    console.log("entrando a getSuscriptionById");

    // El ID de la suscripción se debería pasar como parámetro en la URL
    const subscriptionId = req.params.subscriptionId; // Asume que la ruta es algo como '/subscriptions/:subscriptionId'

    // Llamar a la función del servicio para obtener los datos de la suscripción
    const subscription = await ePaycoService.getSubscriptionById(
      subscriptionId
    );
    console.log(subscription);

    // Si la suscripción se recupera correctamente, enviar los datos al cliente
    res.json({
      success: true,
      message: "Suscripción obtenida con éxito",
      subscription: subscription,
    });
  } catch (error) {
    // En caso de errores, enviar un mensaje adecuado
    console.error("Error al obtener la suscripción:", error);
    res.status(500).json({
      success: false,
      message: "No se pudo obtener la suscripción",
      error: error.message,
    });
  }
}

export async function getSubscriptionTransactions(req, res) {
  try {
    // Obtener el ID de la suscripción desde los parámetros de la ruta
    const subscriptionId = req.params.subscriptionId;

    // Llamar al servicio ePayco para obtener las transacciones
    const transactions = await ePaycoService.getSubscriptionTransactions(
      subscriptionId
    );
    console.log(transactions);

    // Verificar si se obtuvieron transacciones
    if (transactions && transactions.data) {
      // Enviar las transacciones al cliente
      res.json({
        success: true,
        message: "Transacciones obtenidas con éxito",
        transactions: transactions.data,
      });
    } else {
      // Enviar mensaje de que no se encontraron transacciones
      res.status(404).json({
        success: false,
        message:
          "No se encontraron transacciones para la suscripción especificada",
      });
    }
  } catch (error) {
    // Manejar errores y enviar mensaje adecuado
    console.error(
      "Error al obtener las transacciones de la suscripción:",
      error
    );
    res.status(500).json({
      success: false,
      message: "Error al obtener las transacciones de la suscripción",
      error: error.message,
    });
  }
}

export async function cancelSubscription(req, res) {
  const { subscriptionId } = req.params;

  try {
    const result = await ePaycoService.cancelSubscription(subscriptionId);

    if (result.success) {
      res.json({
        success: true,
        message: "La suscripción ha sido cancelada exitosamente",
        data: result.data,
      });
    } else {
      res.status(400).json({
        success: false,
        message: "No se pudo cancelar la suscripción",
        details: result,
      });
    }
  } catch (error) {
    console.error("Error al cancelar la suscripción:", error);
    res.status(500).json({
      success: false,
      message: "Error interno al intentar cancelar la suscripción",
      error: error.message,
    });
  }
}

export async function addCardToCustomer(req, res) {
  try {
    const { customerId, cardData } = req.body;

    console.log("Customer ID:", customerId);
    console.log("Card Data:", cardData);

    // Formatear los datos de la tarjeta
    const formattedCardData = {
      "card[number]": cardData.card_number,
      "card[exp_month]": cardData.exp_month,
      "card[exp_year]": cardData.exp_year,
      "card[cvc]": cardData.cvc,
    };

    console.log("Datos de tarjeta formateados:", formattedCardData);

    // Crear un token para la nueva tarjeta
    const tokenResponse = await ePaycoService.tokenizeCard(formattedCardData);

    if (!tokenResponse || !tokenResponse.id) {
      console.error("Error en la tokenización:", tokenResponse);
      throw new Error(
        tokenResponse?.data?.errors || "Error al generar el token."
      );
    }

    const tokenId = tokenResponse.id;
    console.log("Token ID generado:", tokenId);

    // Asociar el token al cliente
    const associationResponse = await ePaycoService.associateTokenToCustomer(
      customerId,
      tokenId
    );

    res.json({
      message: "Tarjeta agregada con éxito al cliente.",
      data: associationResponse,
    });
  } catch (error) {
    console.error("Error al agregar tarjeta al cliente:", error.message);
    res.status(500).json({ error: error.message });
  }
}

export async function pagoSuscripcion(req, res) {
  try {
    // ePayco enviará los datos en el cuerpo de la solicitud (req.body)
    const datosPago = req.body;

    const resultado = await ePaycoService.procesarPagoEpaycoService(datosPago);

    res.status(200).json({
      mensaje: "Webhook recibido y procesado correctamente.",
      resultado,
    });
  } catch (error) {
    console.error("Error al procesar el webhook de ePayco:", error);
    res
      .status(500)
      .json({ mensaje: "Error al procesar el pago.", error: error.message });
  }
}

export async function marcarNotificacionesLeidas(req, res) {
  try {
    // Obtenemos el ID del usuario desde los parámetros de la solicitud
    const { id } = req.params;

    // Llamamos al servicio para marcar las notificaciones como leídas
    const resultado = await ePaycoService.marcarNotificacionesLeidas(id);
    console.log(resultado);

    // Respondemos con un mensaje de éxito y los detalles del resultado
    res.status(200).json({
      mensaje: "Notificaciones marcadas como leídas correctamente.",
      resultado,
    });
  } catch (error) {
    console.error("Error al marcar las notificaciones como leídas:", error);
    res
      .status(500)
      .json({
        mensaje: "Error al actualizar las notificaciones.",
        error: error.message,
      });
  }
}

export async function viewNotificaciones(req, res) {
  try {
    // Llamar a la función del servicio para obtener los datos de la suscripción
    const notificaciones = await ePaycoService.verNotificaciones();
    console.log(notificaciones);

    // Si la suscripción se recupera correctamente, enviar los datos al cliente
    res.json({
      success: true,
      message: "Notificaciones obtenidas con exito",
      notificaciones: notificaciones,
    });
  } catch (error) {
    // En caso de errores, enviar un mensaje adecuado
    console.error("Error al obtener la suscripción:", error);
    res.status(500).json({
      success: false,
      message: "No se pudieron obtener las notificaciones",
      error: error.message,
    });
  }
}
