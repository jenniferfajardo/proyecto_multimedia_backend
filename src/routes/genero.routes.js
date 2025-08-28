import { Router } from "express";
import { actualizarGenero, borrarGenero, listarGenero, listarGeneros, registrarGenero, } from "../controller/generoController.js";


const router = Router();

router.get("/", listarGeneros)
router.get("/:id", listarGenero)
router.post('/', registrarGenero)
router.delete('/:id',borrarGenero)
router.put('/:id',actualizarGenero)



export default router;
