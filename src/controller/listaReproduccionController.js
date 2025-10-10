import {
  crearListaReproduccionServicio,
  obtenerListasReproduccionServicio,
  añadirContenidoMultimedia,
  obtenerContenidoUltimoOrden,
  obtenerCancionesLista,
  eliminarContenidoMul,
  obtenerListaPaquete,
  CambiarListaPaquete,
  obtenerListasUser,
  obtenerListasRecursos,
  obtenerArchivosCarpeta,
  crearListaRecursosServicio,
  añadirRecursoListaService,
  obtenerListaReproduccionPorIdService,
  obtenerListaRecursoPorIdService,
} from "../services/listaReproduccionService.js";


export const listarListasReproduccion = async (req, res) => {
  try {
    const listarRep = await obtenerListasReproduccionServicio();

    if (!listarRep) {
      return res
        .status(400)
        .send("Error al intentar listar las listas de reproducción");
    }

    res.json(listarRep);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error interno del servidor");
  }
};

export const crearListaReproduccion = async (req, res) => {
  try {
    const data = req.body;
    const response = await crearListaReproduccionServicio(data);

    if (!response) {
      return res.status(400).send("Error al crear la lista de reproducción");
    }

    res.json(response);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error interno del servidor");
  }
};

export const crearListaRecursos = async (req, res) => {
  try {
    const data = req.body;
    const response = await crearListaRecursosServicio(data);

    if (!response) {
      return res.status(400).send("Error al crear la lista de reproducción");
    }

    res.json(response);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error interno del servidor");
  }
};


export const añadirContenidoMul = async (req, res) => {
  
  const { lista_reproduccion_fk, contenido_multimedia_fk } = req.body;
  try {
    const contenidoEnLista = await obtenerContenidoUltimoOrden(
      lista_reproduccion_fk
    );
    let nuevoOrden = 1;

    if (contenidoEnLista) {
      nuevoOrden = contenidoEnLista.orden + 1;
    }

    const response = await añadirContenidoMultimedia({
      orden: nuevoOrden,
      lista_reproduccion_fk,
      contenido_multimedia_fk,
    });

    if (!response) {
      return res
        .status(400)
        .send(
          "Error al intentar la inserción del contenido multimedia en la lista de reproducción"
        );
    }
    //console.log(response);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error interno del servidor");
  }
};

export const añadirRecursoLista = async (req, res) => {
  const { respuesta_fk, lista_recursos_fk } = req.body;

  console.log("Llegaron", respuesta_fk, lista_recursos_fk);

  try {
    const response = await añadirRecursoListaService({
      respuesta_fk,
      lista_recursos_fk,
    });

    if (!response) {
      return res
        .status(400)
        .json({ message: "Error al intentar insertar el recurso en la lista" });
    }

    res.status(200).json(response);
  } catch (error) {
    console.error("Error en añadirRecursoLista:", error.message);

    // 👇 Usa el status del createHttpError si existe
    const status = error.status || 500;
    const message =
      error.message || "Error interno del servidor";

    res.status(status).json({ message });
  }
};

export const verCancionesLista = async (req, res) => {
  
  const { lista_reproduccion_fk } = req.params; 
 
  if (!lista_reproduccion_fk) {
    return res.status(400).send("El campo lista_reproduccion_fk es obligatorio");
  }

  try {
    const contenidoEnLista = await obtenerCancionesLista(lista_reproduccion_fk);
   

    if (!contenidoEnLista) {
      return res
        .status(400)
        .send("No se encontró contenido en la lista de reproducción");
    }
    
    res.json(contenidoEnLista);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error interno del servidor");
  }
};

export const verArchivosCarpeta = async (req, res) => {
  
  const { carpeta } = req.params; 
  console.log("La carpeta es "+carpeta);
  
 
  if (!carpeta ) {
    return res.status(400).send("El campo lista_reproduccion_fk es obligatorio");
  }

  try {
    const contenidoEnLista = await obtenerArchivosCarpeta(carpeta);
   

    if (!contenidoEnLista) {
      return res
        .status(400)
        .send("No se encontró contenido en la lista de reproducción");
    }
    
    res.json(contenidoEnLista);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error interno del servidor");
  }
};


export const verListasUser = async (req, res) => {
  
  const { user } = req.params; 
 
  if (!user) {
    return res.status(400).send("El campo user es obligatorio");
  }

  try {
    const contenidoEnLista = await obtenerListasUser(user);
   

    if (!contenidoEnLista) {
      return res
        .status(400)
        .send("No se encontró contenido en la lista de reproducción");
    }
    
    res.json(contenidoEnLista);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error interno del servidor");
  }
};

export const verListasRecursos = async (req, res) => {
  
  const { enlace } = req.params; 
  //console.log("el enlace es"+ enlace);
  
 
  if (!enlace) {
    return res.status(400).send("El campo enlace es obligatorio");
  }

  try {
    const contenidoEnLista = await obtenerListasRecursos(enlace);
   

    if (!contenidoEnLista) {
      return res
        .status(400)
        .send("No se encontró contenido en la lista de reproducción");
    }
    
    res.json(contenidoEnLista);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error interno del servidor");
  }
};

export const deleteContenidoMul = async (req, res) => {
  const { id } = req.params; 
  
  if (!id) {
    return res.status(400).send("No ha escogido una canción para eliminar de la lista de reproducción");
  }

  try {
    const filasAfectadas = await eliminarContenidoMul(id);

    if (filasAfectadas === 0) {
      return res.status(404).send("No se encontró la canción en la lista de reproducción");
    }

    res.json({ message: "Canción eliminada correctamente" });
  } catch (error) {
    console.error("Error en deleteContenidoMul:", error);
    res.status(500).send("Error interno del servidor");
  }
};


export const verListaPaquete = async (req, res) => {
  // console.log("Llegó aquí verLista", req.params);
  
  
  const { paqueteId } = req.params; 
  //console.log("La lista a revisar"+paqueteId);
  
 
  if (!paqueteId ) {
    return res.status(400).send("El campo paquete_id  es obligatorio");
  }

  try {
    const contenidoEnLista = await obtenerListaPaquete(paqueteId);
   

    if (!contenidoEnLista) {
      return res
        .status(400)
        .send("No se encontró la lista de reproducción del paquete");
    }
    
    res.json(contenidoEnLista);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error interno del servidor");
  }
};


// Función para actualizar listas de reproducción de un paquete
export const CambiarListaPaqueteC = async (req, res) => {
  const { enlaceId, listaInicial, listaSecundaria } = req.body;

  //console.log("Datos recibidos en el controlador:", req.body);

  if (!enlaceId || !listaInicial || !listaSecundaria) {
    return res.status(400).send("Todos los campos son obligatorios.");
  }

  try {
    const resultado = await CambiarListaPaquete(enlaceId, listaInicial, listaSecundaria);
    //console.log("Resultado del cambio de lista:", resultado);

    if (!resultado.success) {
      return res.status(400).send(resultado.message);
    }

    res.json({ message: resultado.message });
  } catch (error) {
    console.error("Error al actualizar el paquete en las listas:", error);
    res.status(500).send("Error interno del servidor.");
  }
};

export const obtenerListaRecursosPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const lista = await obtenerListaRecursoPorIdService(id);

    if (!lista) {
      return res.status(404).send("Lista de recursos no encontrada");
    }

    res.json(lista);
  } catch (error) {
    console.error("Error al obtener lista de recursos:", error);
    res.status(500).send("Error interno del servidor");
  }
};
export const obtenerListaReproduccionPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const lista = await obtenerListaReproduccionPorIdService(id);

    if (!lista) {
      return res.status(404).send("Lista de reproducción no encontrada");
    }

    res.json(lista);
  } catch (error) {
    console.error("Error al obtener lista de reproducción:", error);
    res.status(500).send("Error interno del servidor");
  }
};

