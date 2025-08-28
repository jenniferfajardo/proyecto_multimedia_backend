import {
  crearUsuarioListaServicio,
  obtenerUsuarioListaServicio,
} from "../services/usuarioListaService.js";

export const listarUsuarioLista = async (req, res) => {
  try {
    const listarUsuList = await obtenerUsuarioListaServicio();

    if (!listarUsuList) {
      return res
        .status(400)
        .send("Error al intentar listar las listas de reproducción guardadas");
    }

    res.json(listarUsuList);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error interno del servidor");
  }
};

export const crearUsuarioLista = async (req, res) => {
  try {
    const data = req.body;
    const response = await crearUsuarioListaServicio(data);

    if (!response) {
      return res
        .status(400)
        .send("Error al añadir lista de reproducción a mis guardadas");
    }
    res.json(response)
  } catch (error) {
    console.log(error);
    res.status(500).send("Error interno del servidor");
  }
};
