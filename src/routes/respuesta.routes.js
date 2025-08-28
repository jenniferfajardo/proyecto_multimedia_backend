import { Router } from "express";
import {
  listarRespuestas,
  listarRespuesta,
  actualizarRespuesta,
  listarRespuestasId,
  registrarRespuesta,
} from "../controller/respuestaController.js";
import { guardarArchivoAlCargar } from "../middleware/cargarArchivo.js";

const router = Router();



router.get("/", listarRespuestas);
router.get("/:id", listarRespuesta);
router.post("/", guardarArchivoAlCargar, registrarRespuesta);
router.patch("/:id", actualizarRespuesta);
router.get("/listarRespuesta/:id", listarRespuestasId)

export default router;


