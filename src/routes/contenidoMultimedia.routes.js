import { Router } from "express";
import {
  registrarContenido,
  listarContenidoMul,
  borrarContenido,
  obtenerContenidoPorIdController
} from "../controller/contenidoMultimediaController.js";
import { guardarArchivoAlCargar } from "../middleware/cargarArchivo.js";

const router = Router();

router.get("/", listarContenidoMul);
router.post("/", guardarArchivoAlCargar, registrarContenido);
router.delete('/:id',borrarContenido)
router.get("/:id", obtenerContenidoPorIdController);

export default router;