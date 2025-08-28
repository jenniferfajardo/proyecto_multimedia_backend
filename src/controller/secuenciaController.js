import {
  crearSecuenciaServicio,
  obtenerSecuenciasServicio,
  obtenerSecuenciaPorIdServicio,
  actualizarSecuenciaServicio,
  eliminarSecuenciaServicio,
  añadirItemSecuenciaServicio,
  eliminarItemSecuenciaServicio,
  obtenerItemsSecuenciaServicio
} from "../services/secuenciaService.js";

// Obtener todas las secuencias
export const listarSecuencias = async (req, res) => {
  try {
    const secuencias = await obtenerSecuenciasServicio();
    res.json(secuencias);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error al listar las secuencias");
  }
};

// Obtener una secuencia con sus items
export const obtenerSecuencia = async (req, res) => {
  const { id } = req.params;
  try {
    const secuencia = await obtenerSecuenciaPorIdServicio(id);
    if (!secuencia) {
      return res.status(404).send("Secuencia no encontrada");
    }
    res.json(secuencia);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error al obtener la secuencia");
  }
};

// Ver solo los items de una secuencia
export const verItemsSecuencia = async (req, res) => {
  const { id } = req.params;
  console.log("Llegó a secuencias items");
  try {
    const items = await obtenerItemsSecuenciaServicio(id);
    res.json(items);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error al obtener los items de la secuencia");
  }
};

// Crear nueva secuencia
export const crearSecuencia = async (req, res) => {
  try {
    const { nombre, usuario_fk } = req.body;

    const secuencia = await crearSecuenciaServicio({ nombre, usuario_fk  });

    if (!secuencia) {
      return res.status(400).send("No se pudo crear la secuencia");
    }

    res.status(201).json(secuencia);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error al crear la secuencia");
  }
};

// Añadir item a una secuencia existente
// Controlador para añadir item a secuencia
export const añadirItemSecuencia = async (req, res) => {
  const { id: secuenciaId } = req.params;
  const { recurso_id, recurso_tipo, orden } = req.body;
  console.log('Parámetros recibidos en controlador:', { secuenciaId, recurso_id, recurso_tipo, orden });

  try {
    const nuevoItem = await añadirItemSecuenciaServicio(secuenciaId, recurso_id, recurso_tipo, orden);
    res.status(201).json(nuevoItem);
  } catch (error) {
    console.error("Error al añadir item a la secuencia:", error);
    res.status(500).json({ message: "Error al añadir el item a la secuencia" });
  }
};


// Actualizar secuencia (nombre, descripción)
export const actualizarSecuencia = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion } = req.body;

  try {
    const actualizado = await actualizarSecuenciaServicio(id, { nombre, descripcion });

    if (!actualizado) {
      return res.status(404).send("Secuencia no encontrada");
    }

    res.json({ message: "Secuencia actualizada correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error al actualizar la secuencia");
  }
};

// Eliminar secuencia completa
export const eliminarSecuencia = async (req, res) => {
  const { id } = req.params;
  try {
    const eliminado = await eliminarSecuenciaServicio(id);

    if (!eliminado) {
      return res.status(404).send("Secuencia no encontrada");
    }

    res.json({ message: "Secuencia eliminada correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error al eliminar la secuencia");
  }
};

// Eliminar un recurso específico de una secuencia
export const eliminarItemSecuencia = async (req, res) => {
  
  
  const { id, itemId } = req.params;

  console.log("Item a eliminar", itemId);
  try {
    const eliminado = await eliminarItemSecuenciaServicio(itemId);

    if (!eliminado) {
      return res.status(404).send("Item no encontrado en la secuencia");
    }

    res.json({ message: "Item eliminado de la secuencia" });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error al eliminar el item de la secuencia");
  }
};


import { reemplazarItemsSecuenciaServicio } from "../services/secuenciaService.js";

// Reemplazar todos los items de una secuencia
export const reemplazarItemsSecuencia = async (req, res) => {
  const { id: secuenciaId } = req.params;
  const { items } = req.body;

  if (!items || !Array.isArray(items)) {
    return res.status(400).json({ message: "No se recibieron items para reemplazar" });
  }

  try {
    const currentItems = await obtenerItemsSecuenciaServicio(secuenciaId);
    await Promise.all(currentItems.map(item => eliminarItemSecuenciaServicio(item.id)));

    await Promise.all(
      items.map(item =>
        añadirItemSecuenciaServicio(secuenciaId, item.recurso_id, item.recurso_tipo, item.orden)
      )
    );

    res.json({ message: "Items reemplazados correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al reemplazar items de la secuencia" });
  }
};




