import { Router } from "express";
import {
  listarUsuarioLista,
  crearUsuarioLista,
} from "../controller/usuarioListaController.js";

const router = Router();

router.get("/", listarUsuarioLista);
router.post("/", crearUsuarioLista);

export default router;
