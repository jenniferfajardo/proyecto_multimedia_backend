import {
  obtenerSolicitudesServicio,
  obtenerSolicitudServicio,
  crearSolicitudServicio,
  actualizarSolicitudServicio,
  obtenerSolicituRealizada,
  obtenerSolicitudesUsuario,
  aprobarSolicitudServicio,
  countSolicitudesRealizadas,
  solicitarCancionServicio,
  obtenerSolicitudeCancionesUsuario,
  obtenerSolicitudesCancionesServicio,
  aprobarSolicitudCancionesServicio,
  rechazarSolicitudCancionesServicio,
  verificarSolicitudService,
} from "../services/solicitudService.js";

export const listarSolicitudes = async (req, res) => {
  try {
    const solicitudes = await obtenerSolicitudesServicio();
    res.json(solicitudes);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Error al obtener las solicitudes" });
  }
};
export const listarSolicitudesCanciones = async (req, res) => {
  try {
    const solicitudes = await obtenerSolicitudesCancionesServicio();
    res.json(solicitudes);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Error al obtener las solicitudes" });
  }
};

export const listarSolicitud = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("El id para buscar es ",id);
    const solicitud = await obtenerSolicitudServicio(id);
    console.log(solicitud);
    
    res.json(solicitud);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener la solicitud" });
  }
};

export const listarSolicitudRealizada = async (req, res) => {
  try {
    const { enlace} = req.params;
    const solicitud = await obtenerSolicituRealizada(enlace);
    res.json(solicitud);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener la solicitud" });
  }
};

export const listarSolicitudesUsuario = async (req, res) => {
  try {
    const {id} = req.params;
    // console.log("El id del usuario"+id)
    const solicitudes = await obtenerSolicitudesUsuario(id);
    res.json(solicitudes);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener la solicitud" });
  }
};

export const listarSolicitudesCancionesUsuario = async (req, res) => {
  try {
    const {id} = req.params;
    console.log("El id del usuario solicito"+id)
    const solicitudes = await obtenerSolicitudeCancionesUsuario(id);
    res.json(solicitudes);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener la solicitud" });
  }
};


export const verificarPagoSolicitud = async (req, res) => {
  try {
    const {pagoId} = req.params;
    console.log("El id del pago a verificar"+pagoId)
    const solicitudes = await verificarSolicitudService(pagoId);
    res.json(solicitudes);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener la solicitud" });
  }
};

export const registrarSolicitud = async (req, res) => {
  try {
    const { descripcion, tipo_fk, tipo_voz, intencion, usuario_fk, paquete_fk, pago_fk } = req.body;

    const fechaInicio = new Date();

    const data_solicitud = {
      descripcion,
      tipo_fk,
      tipo_voz,
      intencion,
      fechaInicio,
      fechaFinalizacion: new Date(
        fechaInicio.getTime() + 15 * 24 * 60 * 60 * 1000
      ),
      estado: "pendiente",
      usuario_fk,
      paquete_fk,
      ...(pago_fk && { pago_fk }) // Agrega pago_fk solo si existe
    };

    const created = await crearSolicitudServicio(data_solicitud);

    res.json(created);
  } catch (error) {
    res.status(500).json({ error: "Error al crear la solicitud" });
  }
};


export const actualizarSolicitud = async (req, res) => {
  const { id } = req.params;
  const { titulo, descripcion } = req.body;


  const fechaInicio = new Date();
  const fechaFinalizacion = new Date( fechaInicio.getTime() + 15 * 24 * 60 * 60 * 1000)

  try {
    const nuevosDatos = {
      fechaInicio,
      fechaFinalizacion
    };

    if (titulo) nuevosDatos.titulo = titulo;
    if (descripcion) nuevosDatos.descripcion = descripcion;

    const actualizaciónSolicitudServicio = await actualizarSolicitudServicio(
      nuevosDatos,
      id
    );

    res.json(actualizaciónSolicitudServicio)

  } catch (error) {
    res.status(500).json({ error: "Error al actualizar la solicitud" });
  }
};

export const aprobarSolicitud = async (req, res) => {
  const { id } = req.params;
  
  try {
    
    const aprobacionSolicitud = await aprobarSolicitudServicio(id);
    console.log(aprobacionSolicitud)
    res.json(aprobacionSolicitud)

  } catch (error) {
    res.status(500).json({ error: "Error al aprobar la solicitud" });
  }
};

export const aprobarSolicitudCanciones = async (req, res) => {
  const { id } = req.params;
  
  try {
    
    const aprobacionSolicitud = await aprobarSolicitudCancionesServicio(id);
    console.log(aprobacionSolicitud)
    res.json(aprobacionSolicitud)

  } catch (error) {
    res.status(500).json({ error: "Error al aprobar la solicitud" });
  }
};


export const rechazarSolicitudCanciones = async (req, res) => {
  const { id } = req.params;
  
  try {
    
    const rechazoSolicitud = await rechazarSolicitudCancionesServicio(id)
    console.log(rechazoSolicitud)
    res.json(rechazoSolicitud)

  } catch (error) {
    res.status(500).json({ error: "Error al rechazar la solicitud" });
  }
};

export const conteoSolicitudes = async (req, res) => {
  const { id } = req.params;
  try {
    
    const contarSolicitudes = await countSolicitudesRealizadas(id);

    res.json(contarSolicitudes)

  } catch (error) {
    res.status(500).json({ error: "Error al contar los tipos de solicitud" });
  }
};

export const solicitarCancion = async (req, res) => {
  console.log("Llegó la canción a solicitar");
  
  try {
    const { autor,cancion, usuario_fk } = req.body;

    const fechaInicio = new Date();

    const data_solicitud = {
      autor,
      cancion,
      usuario_fk,
      fechaInicio,
      estado: "pendiente"
    };

    const created = await solicitarCancionServicio(data_solicitud);

    res.json(created);
  } catch (error) {
    res.status(500).json({ error: "Error al crear la solicitud" });
  }
};