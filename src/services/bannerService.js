import { conexionBD } from "../config/conexion.js";

export const registrarBannerService = async (banner) => {
  const conexion = await conexionBD();
  const [resultado] = await conexion.execute(
    "INSERT INTO banner(posicion, nombre_banner, nombre_archivo) VALUES (?,?,?)", [banner.posicion, banner.nombreBanner, banner.nombreArchivo]
  );
  conexion.release();
  return resultado;
}
//   const conexion = await conexionBD();
//   const [resultado] = await conexion.execute(
//     "INSERT INTO banner(posicion, nombreBanner, nombreArchivo) VALUES (?,?,?)",
//     [banner.posicion, banner.nombreBanner, banner.nombreArchivo]
//   );
//   return resultado;
// };

export const actualizarBannerIdServicio = async (id, nuevosCampos) => {
  const conexion = await conexionBD();

  // Construir la consulta dinámica para actualizar los campos proporcionados
  let consulta = "UPDATE banner SET ";
  const valores = [];
  const campos = Object.keys(nuevosCampos);
  campos.forEach((campo, index) => {
    consulta += `${campo} = ?`;
    valores.push(nuevosCampos[campo]);
    if (index < campos.length - 1) {
      consulta += ", ";
    }
  });
  consulta += " WHERE id = ?";

  // Agregar el ID al array de valores
  valores.push(id);

  // Ejecutar la consulta con los valores dinámicos
  const [resultado] = await conexion.query(consulta, valores);
  conexion.release();
  conexion.end()
  return resultado;
};

export const obtenerBannersServicio = async () => {
  const conexion = await conexionBD();
  const [banners, campos] = await conexion.query("SELECT * FROM banner ORDER BY banner.posicion ASC");
  conexion.release();
  conexion.end()
  return banners;
};

export const ordenarBannersPosiciones = async (banners) => {
  console.log(banners);
  banners.forEach(async (bannerPosicion, index) => {
    await actualizarBannerIdServicio(bannerPosicion, { posicion: index + 1 })
  });
}