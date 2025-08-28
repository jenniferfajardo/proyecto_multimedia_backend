import { Router } from "express";
import {
  listarSoliRespuestaByRespuesta,
  listarSoliRespuestas,
  listarSoliRespuestaBySolicitud,
} from "../controller/solicitudes_RespuestasController.js";
const router = Router();

router.get("/", listarSoliRespuestas);
router.get("/listarsolicitud/:id", listarSoliRespuestaBySolicitud);
router.get("/listarRespuesta/:id", listarSoliRespuestaByRespuesta);

export default router;
