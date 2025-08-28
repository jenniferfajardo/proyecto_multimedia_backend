import {
  obtenerRespuestasServicio,
  obtenerRespuestaServicio,
  crearRespuestaServicio,
  actualizarRespuestaSevicio,
  obtenerRespuestasServicioId,
} from "../services/respuestaService.js";

export const listarRespuestas = async (req, res) => {
  try {    
    const respuestas = await obtenerRespuestasServicio();
    res.json(respuestas);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener los respuestas" });
  }
};

export const listarRespuesta = async (req, res) => {
  try {
    const { id } = req.params;
    
    const respuesta = await obtenerRespuestaServicio(id);
    res.json(respuesta);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener la respuesta" });
  }
};

export const listarRespuestasId = async (req, res) => {
  try {
    
    const { id } = req.params;
    console.log("Llegamos al control de respuesta ",id);
    const respuesta = await obtenerRespuestasServicioId(id);
    console.log(respuesta);
    
    res.json(respuesta);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener la respuesta" });
  }
};

export const registrarRespuesta = async (req, res) => {
  try {
    const { mensaje, user, solicitud, titulo, parentId } = req.body;

    const archivo = req.file ? req.file.filename : null;

    // Si parentId es undefined, null, o la cadena 'null', lo asignamos a 0 o null
    const respuesta = {
      mensaje,
      titulo,
      archivo,
      fecha: new Date(),
      user,
      solicitud,
      parentId: parentId === 'null' || parentId == null ? 0 : parentId // Convertir 'null' a 0 o dejarlo como null si es necesario
    };

    console.log(respuesta);

    const created = await crearRespuestaServicio(respuesta);
    res.json(created);
  } catch (error) {
    console.error("Error en la creación de respuesta:", error);
    res.status(500).json({ error: "Error en la creación de respuesta" });
  }
};







export const actualizarRespuesta = async (req, res) => {
  const { mensaje } = req.body;
  const { id } = req.params;

  try {
    const fecha = new Date();
    const nuevosdDatos = { fecha };
    if (mensaje) nuevosdDatos.mensaje = mensaje;
    const actualizaciónRespuestaServicio = await actualizarRespuestaSevicio(
      nuevosdDatos,
      id
    );
    if (!actualizaciónRespuestaServicio)
      return res.json({
        msg: "No se pudo actualizar los datos de la respuesta",
      });
    res.json(actualizaciónRespuestaServicio);
  } catch (error) {
    res.status(500).json({ error: "Error en la actualizacion del usuario" });
  }
};
