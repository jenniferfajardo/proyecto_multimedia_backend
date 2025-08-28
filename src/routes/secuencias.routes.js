import { Router } from "express";

import {
  crearSecuencia,
  listarSecuencias,
  obtenerSecuencia,
  actualizarSecuencia,
  eliminarSecuencia,
  añadirItemSecuencia,
  eliminarItemSecuencia,
  verItemsSecuencia,
  reemplazarItemsSecuencia,
} from "../controller/secuenciaController.js";

import { autenticacion } from "../middleware/auth.js";

const router = Router();

// Obtener todas las secuencias
router.get("/", listarSecuencias);

// Obtener una secuencia con sus items
router.get("/:id", obtenerSecuencia);

// Ver solo los items de una secuencia (opcional)
router.get("/:id/items", verItemsSecuencia);

// Crear una nueva secuencia
router.post("/", crearSecuencia);

// Añadir un recurso a una secuencia existente
router.post("/:id/items", añadirItemSecuencia);

// Actualizar metadata (nombre, descripción) de la secuencia
router.put("/:id", actualizarSecuencia);

// Reemplazar todos los items de una secuencia
router.put("/:id/items", reemplazarItemsSecuencia );


// Eliminar una secuencia completa
router.delete("/:id", eliminarSecuencia);

// Eliminar un item específico de una secuencia
router.delete("/:id/items/:itemId", eliminarItemSecuencia);

export default router;
