import { conexionBD } from "../config/conexion.js";

export const obtenerUsuarioListaServicio = async () => {
  const conexion = await conexionBD();
  const [UsuarioLista, campos] = await conexion.query(
    "SELECT * FROM usuario_lista"
  );
  conexion.release();
  return UsuarioLista;
};

export const crearUsuarioListaServicio = async (data) => {
  const conexion = await conexionBD();
  const [resultado, campos] = await conexion.execute(
    "INSERT INTO usuario_lista (usuario_fk, lista_reproduccion_fk) VALUES (?,?)",
    [data.usuario_fk, data.lista_reproduccion_fk]
  );
  conexion.release();
  if (resultado.affectedRows === 0) {
    throw createHttpError(400, "Error en la inserción de datos");
  }
  return resultado;
};

