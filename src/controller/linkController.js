import {
    actualizarNombreEnlaceSevicio,
  generarTokenEnlaceServicio,
  liberarTokenServicio,
  marcarTokenEnUsoServicio,
  obtenerArchivoPaqueteService,
  obtenerCanListaPaquete,
  obtenerDataListaPaquete,
obtenerLinksPaqueteId,
validarTokenEnlaceServicio,
marcarTokenDisponibleServicio,
actualizarLatidoServicio

  } from "../services//linkService.js";
  
  export const obtenerArchivoPaquete = async (req, res) => {
    try {
        // Extracción de parámetros de la query
        const { userId, paqueteId, tipoId,enlaceId } = req.query;
        //console.log("Aquí llegó archivos "+userId+ " "+ paqueteId+ " "+tipoId, "Enlace "+enlaceId);
        // Aquí deberías llamar a tu función de servicio con los parámetros extraídos
        const archivos = await obtenerArchivoPaqueteService(userId, paqueteId, tipoId,enlaceId);
        //console.log(archivos);
        
        
        if (archivos) {
            res.json(archivos);
        } else {
            res.status(404).json({ error: "No se encontraron archivos" });
        }
    } catch (error) {
        console.error("Error al obtener los archivos del paquete", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
};

  
  export const listarLinksPaquete = async (req, res) => {
    
    try {
      const { id } = req.params;
      //console.log("Llegó el id aquí 1 "+id)
      const enlaces = await obtenerLinksPaqueteId(id);
      res.json(enlaces);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener los enlaces" });
    }
  };
  

  export const obtenerListaPaquete = async (req, res) => {
    
    try {
      const { id } = req.params;
      //console.log("Llegó el id aquí la lista"+id)
      const enlaces = await obtenerDataListaPaquete(id);
      //console.log(enlaces);
      
      res.json(enlaces);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener los enlaces" });
    }
  };

  export const obtenerSongsPaquete = async (req, res) => {
    
    try {
      const { id } = req.params;
      //console.log("Llegó el id aquí del enlace ? "+id)
      const enlaces = await obtenerCanListaPaquete(id)
      //console.log(enlaces);
      
      res.json(enlaces);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener los enlaces" });
    }
  };

  export const actualizarNombreLink = async (req, res) => {
    
    const { id } = req.params;
    const { nombre } = req.body;

    //console.log("llegó el id "+id+" y el nombre "+nombre);
    try {
        
      const actualizarNombreEnlace = await actualizarNombreEnlaceSevicio(
        nombre,
        id
      );
      //console.log(actualizarNombreEnlace)
      res.json(actualizarNombreEnlace)
  
    } catch (error) {
        console.log(error)
      res.status(500).json({ error: "Error al actualizar el nombre del enlace" });
    }
  };

  
// ✅ Generar token con campos activo y ultimo_latido
export const generarTokenEnlace = async (req, res) => {
  try {
    const { id, dispositivo, password } = req.body;

    const { token } = await generarTokenEnlaceServicio(id, dispositivo, password);
    res.json({ token });
  } catch (error) {
    console.error("Error al generar el token del enlace", error);
    res.status(500).json({ error: "Error al generar el token del enlace" });
  }
};


// ✅ Validar token
export const validarTokenEnlace = async (req, res) => {
  try {
    const { token, dispositivo } = req.body;

    const enlace = await validarTokenEnlaceServicio(token, dispositivo);

    res.json({ message: "Acceso concedido", enlace });
  } catch (error) {
    console.error("Error al validar el token", error.message);
    res.status(403).json({ error: error.message });
  }
};


// ✅ Marcar token en uso (activo = 1)
export const marcarTokenEnlace = async (req, res) => {
  try {
    const { token } = req.body;
    
    const enlace = await marcarTokenEnUsoServicio(token);
    res.json({ message: "Token marcado en uso", enlace });
  } catch (error) {
    console.error("Error al marcar el token", error.message);
    res.status(403).json({ error: error.message });
  }
};


// ✅ Liberar token (activo = 0)
export const liberarTokenEnlace = async (req, res) => {
  console.log("📥 Liberar token recibido:", req.body);
  try {
    const { token } = req.body;
    await liberarTokenServicio(token);
    console.log("✅ Token liberado:", token);
    res.json({ message: "Token liberado (o ya estaba libre)." });
  } catch (error) {
    console.error("❌ Error al liberar token", error.message);
    res.json({ message: "Token liberado (best effort)." });
  }
};




// ✅ Marcar token como disponible (igual que liberar)
export const marcarTokenDisponibleEnlace = async (req, res) => {
  try {
    const { token } = req.body;

    const enlace = await marcarTokenDisponibleServicio(token);
    res.json({ message: "Token marcado como disponible", enlace });
  } catch (error) {
    console.error("Error al marcar el token como disponible", error.message);
    res.status(500).json({ error: error.message });
  }
};


// ✅ Nuevo: actualizar latido del cliente
export const actualizarLatidoEnlace = async (req, res) => {
  try {
    const { token } = req.body;
    console.log("👉 Token recibido en latido:", token); // 👈

    const enlace = await actualizarLatidoServicio(token);
    res.json({ message: "Latido actualizado", enlace });
  } catch (error) {
    console.error("Error al actualizar latido", error.message);
    res.status(500).json({ error: error.message });
  }
};

