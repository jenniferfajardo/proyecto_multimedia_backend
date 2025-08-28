import { conexionBD } from "../config/conexion.js";

export const obtenerArtistas = async () => {
  const conexion = await conexionBD();
  const [artistas, campos] = await conexion.query("SELECT * FROM artista");
    
  conexion.release();
  return artistas;
};

export const obtenerArtistaServicio = async (id) => {
    const conexion = await conexionBD();
    const [resultado] = await conexion.query(
      "SELECT * FROM artista where id = ?",
      [id]
    );
    conexion.release();
    if (resultado.length > 0) {
      return resultado[0];
    } else {
      return null;
    }
  };

export const crearArtista = async (solicitud) => {
    const conexion = await conexionBD();
    const [resultado, campos] = await conexion.execute(
      "INSERT INTO artista (nombre, estado) VALUES (?,?)",
      [
        solicitud.nombre,
        solicitud.estado,
      ]
    );
  
    const idArtistaInsertado = resultado.insertId;
    const obtenerArtista = await obtenerArtistaServicio(idArtistaInsertado);
  
    conexion.release();
    return obtenerArtista;
  };


  export const actualizarArtistaServicio = async (nombre, id) => {
    const conexion = await conexionBD();
    try {
      const [resultado] = await conexion.query(
        "UPDATE artista SET nombre = ? WHERE id = ?",
        [nombre, id]
      );
      const artistaActualizado = await obtenerArtistaServicio(id);
      return artistaActualizado;
    } finally {
      conexion.release();
    }
  }


  export const eliminarArtistaService = async (id) => {
    const conexion = await conexionBD();
    try {
      const [result] = await conexion.execute(
        "DELETE FROM artista WHERE id = ?",
        [id]
      );
      conexion.release();
      return result.affectedRows; // Devolvemos el número de filas afectadas
    } catch (error) {
      console.error('Error al eliminar el artista:', error);
      throw error;
    } finally {
      if (conexion) conexion.release();
    }
  };
  