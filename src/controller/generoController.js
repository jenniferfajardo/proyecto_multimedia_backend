import { crearGenero, obtenerGenerosServicio, obtenerGeneroServicio, eliminarGeneroService, actualizarGeneroServicio } from "../services/generoService.js";

export const listarGeneros = async (req, res) => {
  try {
    const listarGen = await obtenerGenerosServicio();

    if (!listarGen) {
      return res.status(400).send("Error al intentar listar los géneros");
    }

    res.json(listarGen);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error interno del servidor");
  }
};


export const listarGenero = async (req, res) => {
  try {
    const { id } = req.params;
    const genero = await obtenerGeneroServicio(id);
    res.json(genero);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener el genero" });
  }
};

export const registrarGenero = async (req, res) => {
  try {
    const { nombre} = req.body;  
    const data_solicitud = {
      nombre,
      estado: 1,
    };

    const created = await crearGenero(data_solicitud);

    res.json(created);
  } catch (error) {
    res.status(500).json({ error: "Error al crear el genero" });
  }
};


export const borrarGenero = async (req, res) => {
  const { id } = req.params; 
  
    try {
    const filasAfectadas = await eliminarGeneroService(id);

    if (filasAfectadas === 0) {
      return res.status(404).send("No se encontró el género seleccionado");
    }

    res.json({ message: "Género eliminado correctamente" });
  } catch (error) {
    console.error("Error en deleteContenidoMul:", error);
    res.status(500).send("Error interno del servidor");
  }
};


export const actualizarGenero = async (req, res) => {
  console.log("Entra?");
  const { id } = req.params;
  const { nombre } = req.body;

  try {
    // Validar que el nombre y el id estén presentes
    if (!nombre || !id) {
      return res.status(400).json({ error: 'Nombre y ID son requeridos' });
    }

    // Llamar al servicio para actualizar el género
    const generoActualizado = await actualizarGeneroServicio(nombre, id);

    // Verificar si el género fue actualizado
    if (generoActualizado) {
      return res.status(200).json({
        message: 'Género actualizado exitosamente',
        data: generoActualizado,
      });
    } else {
      return res.status(404).json({ error: 'Género no encontrado' });
    }
  } catch (error) {
    console.error('Error al actualizar el género:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};
