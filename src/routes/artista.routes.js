import { Router } from "express";
import { autenticacion } from "../middleware/auth.js";
import {
  actualizarArtista,
  borrarArtista,
  formularioArtista,
  listarArtista,
  listarArtistas,
  registrarArtista,
} from "../controller/artistaController.js";
const router = Router();

router.get("/", listarArtistas);
router.get("/:id", listarArtista);
router.get("/formularioArtista", formularioArtista);
router.post('/', registrarArtista)
router.delete("/:id",borrarArtista)
router.put("/:id",actualizarArtista)
// router.post('/login',login)

export default router;