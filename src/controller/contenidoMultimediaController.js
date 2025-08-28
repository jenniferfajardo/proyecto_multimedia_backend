import {
  registrarContenidoMultimedia,
  listarContenidoMult,
  eliminarContenidoService,
  obtenerContenidoPorId,
} from "../services/contenidoMultimediaService.js";

export const listarContenidoMul = async (req, res) => {
  try {
    const contenido = await listarContenidoMult();

    if (!contenido) {
      return res
        .status(400)
        .send("Error al intentar listar los contenidos multimedia");
    }
    res.json(contenido);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error interno del servidor");
  }
};

export const registrarContenido = async (req, res) => {
  try {
    let archivoNombre;

    if (req.file) {
      archivoNombre = req.file.filename;
    } else {
      archivoNombre = undefined;
    }

    const { nombre, categoria, artista, tipo } = req.body;

    const data = {
      nombre,
      archivo: archivoNombre,
      categoria_fk: categoria,
      artista_fk: artista,
      tipo_fk: tipo,
    };

    // Intentar registrar el contenido multimedia
    try {
      const response = await registrarContenidoMultimedia(data);
      res.status(200).json(data);
    } catch (error) {
      // Si ya existe contenido con ese nombre, se devuelve un error 400
      if (error.message === "El contenido multimedia ya existe con este nombre.") {
        return res.status(400).json({ error: error.message });
      }
      throw error;
    }
  } catch (error) {
    console.log(error);
    res.status(500).send("Error interno del servidor");
  }
};


export const borrarContenido = async (req, res) => {
  const { id } = req.params; 
  
    try {
    const filasAfectadas = await eliminarContenidoService(id);
    if (filasAfectadas === 0) {
      return res.status(404).send("No se encontró la canción seleccionado");
    }

    res.json({ message: "Canción eliminada correctamente" });
  } catch (error) {
    console.error("Error en el borrado de la canción:", error);
    res.status(500).send("Error interno del servidor");
  }
};

export const obtenerContenidoPorIdController = async (req, res) => {
  const { id } = req.params;

  try {
    const contenido = await obtenerContenidoPorId(id);

    if (!contenido) {
      return res.status(404).json({ error: "Contenido no encontrado" });
    }

    res.json(contenido);
  } catch (error) {
    console.error("Error al obtener contenido por ID:", error);
    res.status(500).send("Error interno del servidor");
  }
};

