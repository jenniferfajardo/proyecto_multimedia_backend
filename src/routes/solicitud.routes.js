import { Router } from "express";
import {
  listarSolicitudes,
  listarSolicitud,
  registrarSolicitud,
  actualizarSolicitud,
  listarSolicitudRealizada,
  listarSolicitudesUsuario,
  aprobarSolicitud,
  conteoSolicitudes,
  solicitarCancion,
  listarSolicitudesCancionesUsuario,
  listarSolicitudesCanciones,
  aprobarSolicitudCanciones,
  rechazarSolicitudCanciones,
  verificarPagoSolicitud,
} from "../controller/solicitudController.js";
const router = Router();

router.get("/", listarSolicitudes);
router.get("/canciones", listarSolicitudesCanciones);
router.get("/:id", listarSolicitud);
router.get("/:enlace/view", listarSolicitudRealizada);
router.get("/:id/solicitudes", listarSolicitudesUsuario);
router.get("/:id/solicitudes-canciones", listarSolicitudesCancionesUsuario);
router.get("/:id/tiposolicitud",conteoSolicitudes );
router.get("/verificar-solicitud/:pagoId",verificarPagoSolicitud);
router.post("/", registrarSolicitud);
router.post("/cancion", solicitarCancion);
router.patch("/:id", actualizarSolicitud);
router.patch("/:id/aprobar", aprobarSolicitud);
router.patch("/:id/aprobar-cancion", aprobarSolicitudCanciones);
router.patch("/:id/rechazar-cancion", rechazarSolicitudCanciones);

export default router;
