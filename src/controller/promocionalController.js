
import { obtenerListasPromocionalesServicio,agregarPromocional, obtenerPromocionesAgregados, listarPromocionalesServicio, cambiarMinutosPromocional, eliminarPromocional, diasPromocionalServicio, cambiarCancionesPromocional } from "../services/listaPromocionalesService.js";
  
export const obtenerPromocionales = async (req, res) => {
    try {
        // Extraer parámetros de la cadena de consulta (query string)
        const { lista_promocional_fk, tipo_fk } = req.query;
        //console.log("Aquí llegó la lista "+lista_promocional_fk+ "el tipo "+ tipo_fk);
        // Aquí deberías llamar a tu función de servicio con los parámetros extraídos
        const archivos = await obtenerPromocionesAgregados(lista_promocional_fk, tipo_fk);
        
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


export const listarPromocionales = async (req, res) => {
  try {
      // Extraer parámetros de la cadena de consulta (query string)
      const { lista_promocional_fk } = req.query;
      console.log("Aquí llegó "+lista_promocional_fk);
      // Aquí deberías llamar a tu función de servicio con los parámetros extraídos
      const archivos = await listarPromocionalesServicio(lista_promocional_fk);
      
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


  

  export const obtenerListasPromoPaquete = async (req, res) => {
    
    try {
      const { id } = req.params;
      console.log("Llegó el id no "+id)
      const listas_p = await obtenerListasPromocionalesServicio(id);
      res.json(listas_p);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener los enlaces" });
    }
  };


  export const añadirPromocional = async (req, res) => {
    const { lista_promocional_fk, respuesta_fk } = req.body;
  
    try {
      const response = await agregarPromocional({
        lista_promocional_fk,
        respuesta_fk
      });
  
      if (!response) {
        return res
          .status(400)
          .send(
            "Error al intentar la inserción del contenido multimedia en la lista de reproducción"
          );
      }
  
      res.status(200).json(response);
    } catch (error) {
      // Si el error es un 400, lo enviamos tal cual, si es otro, mandamos error genérico
      if (error.status === 400) {
        res.status(400).send(error.message);
      } else {
        res.status(500).send("Error interno del servidor");
      }
    }
  };
  
  

  export const cambiarMinutos = async (req, res) => {
    const { id } = req.params;
    const { minutos } = req.body;
    console.log("Estos son los minutos"+minutos);
    
    try {
      
      const edicion = await cambiarMinutosPromocional(id,minutos);
      console.log(edicion)
      res.json(edicion)
  
    } catch (error) {
      res.status(500).json({ error: "Error al cambiar los minutos" });
    }
  };

  export const cambiarCanciones = async (req, res) => {
    const { id } = req.params;
    const { canciones } = req.body;
    console.log("Estas son los canciones"+canciones);
    
    try {
      
      const edicion = await cambiarCancionesPromocional(id,canciones);
      console.log(edicion)
      res.json(edicion)
  
    } catch (error) {
      res.status(500).json({ error: "Error al cambiar las canciones" });
    }
  };

  export const deletePromocional = async (req, res) => {
    const { id } = req.params; 
    console.log("El promocional a eliminar es ",id);
    
    
    try {
      const filasAfectadas = await eliminarPromocional(id);
  
      if (filasAfectadas === 0) {
        return res.status(404).send("No se encontró el promocional");
      }
  
      res.json({ message: "Promocional eliminado correctamente" });
    } catch (error) {
      console.error("Error en la eliminación:", error);
      res.status(500).send("Error interno del servidor");
    }
  };

  export const diasPromocionales = async (req, res) => {
    try {
        // Extraer parámetros de la cadena de consulta (query string)
        const { archivo, enlaceId } = req.query;
        console.log("Aquí llegó el dia promocional "+archivo+"y el enlace "+enlaceId);
        // Aquí deberías llamar a tu función de servicio con los parámetros extraídos
        const archivos = await diasPromocionalServicio(archivo,enlaceId)
        
        if (archivos) {
            res.json(archivos);
        } else {
            res.status(404).json({ error: "No se encontraron dias para este archivo" });
        }
    } catch (error) {
        console.error("Error al obtener los dias del promocional", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
  };
  