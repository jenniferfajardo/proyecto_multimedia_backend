import { Router } from "express";
import { autenticacion } from "../middleware/auth.js";
import { añadirPromocional, cambiarCanciones, cambiarMinutos, deletePromocional, diasPromocionales, listarPromocionales, obtenerListasPromoPaquete, obtenerPromocionales } from "../controller/promocionalController.js";
const router = Router();

router.get("/listPromocionales", listarPromocionales);
router.get("/verPromocionales", obtenerPromocionales);
router.get("/diasPromocionales", diasPromocionales);
router.get("/:id", obtenerListasPromoPaquete);
router.post("/addPromocional", añadirPromocional)
router.put("/:id",cambiarMinutos)
router.put("/canciones/:id",cambiarCanciones)
router.delete("/:id",deletePromocional)


// router.put("/:id/editnombre", actualizarNombreLink);


export default router;