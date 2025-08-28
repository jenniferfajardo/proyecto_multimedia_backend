import { Router } from "express";
import { autenticacion } from "../middleware/auth.js";
import {
    actualizarNombreLink,
  generarTokenEnlace,
  liberarTokenEnlace,
  listarLinksPaquete,
  marcarTokenEnlace,
  obtenerArchivoPaquete,
  obtenerListaPaquete,
  obtenerSongsPaquete,
  validarTokenEnlace,
  actualizarLatidoEnlace
} from "../controller/linkController.js";
const router = Router();

router.get("/archivos", obtenerArchivoPaquete);
router.get("/:id", listarLinksPaquete);
router.get("/:id/lista", obtenerListaPaquete);
router.get("/:id/package", obtenerSongsPaquete);
router.put("/:id/editnombre", actualizarNombreLink);
router.post("/generar-token", generarTokenEnlace);
router.post("/validar-token", validarTokenEnlace);
router.post("/marcar-token", marcarTokenEnlace);
//router.post("/validar-password", validarPasswordEnlace);
router.post("/liberar-token", liberarTokenEnlace);
router.post("/latido", actualizarLatidoEnlace);

export default router;