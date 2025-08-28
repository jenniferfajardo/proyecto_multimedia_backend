import { Router } from "express";
import { listarPaquetes, notificarPrueba, obtenerPagosPaquete, obtenerUsuariosPaquetePorId, paqueteId, registrarPaquete,updateEstadoPago,updateMedioPago, updatePaquete, verNotificaciones } from "../controller/paqueteController.js";

const router = Router();

router.get("/", listarPaquetes);
router.get("/:id", paqueteId);
router.get("/:id/usuarios", obtenerUsuariosPaquetePorId);
router.post("/", registrarPaquete);
router.put("/medio-pago/:id",updateMedioPago);
router.put("/ingresar-pago/:id",updateEstadoPago);
router.get("/pagos/:id", obtenerPagosPaquete);
router.put("/negociar-paquete/:id",updatePaquete);
router.get('/ver-notificaciones/:id',verNotificaciones)
router.post('/notificar-prueba/:id',notificarPrueba)

export default router;