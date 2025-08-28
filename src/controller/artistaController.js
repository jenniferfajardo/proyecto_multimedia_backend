import { actualizarArtistaServicio, crearArtista, eliminarArtistaService, obtenerArtistaServicio, obtenerArtistas } from "../services/artistaService.js";



export const listarArtistas = async (req, res) => {
  try {
    const artistas = await obtenerArtistas();
    res.json(artistas);
  } catch (error) {
    console.log(error);
    res.render("index", { mensaje: error.message });
  }
};

export const formularioArtista = async (req, res) => {
  try {
    res.render("./artista/formularioArtista");
  } catch (error) {
    console.log(error);
    res.render("index", { mensaje: error.message });
  }
};

export const listarArtista = async (req, res) => {
    try {
      const { id } = req.params;
      const artista = await obtenerArtistaServicio(id);
      res.json(artista);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener el artista" });
    }
  };
  
  export const registrarArtista = async (req, res) => {
    try {
      const { nombre} = req.body;  
      const data_solicitud = {
        nombre,
        estado: 1,
      };
  
      const created = await crearArtista(data_solicitud);
  
      res.json(created);
    } catch (error) {
      res.status(500).json({ error: "Error al crear el artista" });
    }
  };


  export const actualizarArtista = async (req, res) => {
    // console.log("Entra?");
    const { id } = req.params;
    const { nombre } = req.body;
  
    try {
      // Validar que el nombre y el id estén presentes
      if (!nombre || !id) {
        return res.status(400).json({ error: 'Nombre y ID son requeridos' });
      }
  
      // Llamar al servicio para actualizar el género
      const artistaActualizado = await actualizarArtistaServicio(nombre,id);
  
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
  
  export const borrarArtista = async (req, res) => {
    const { id } = req.params; 
    
      try {
      const filasAfectadas = await eliminarArtistaService(id);
  
      if (filasAfectadas === 0) {
        return res.status(404).send("No se encontró el género seleccionado");
      }
  
      res.json({ message: "Género eliminado correctamente" });
    } catch (error) {
      console.error("Error al borrar el artista:", error);
      res.status(500).send("Error interno del servidor");
    }
  };
  