import { Router } from "express";
import { crearSuscripcion } from '../controllers/subscriptionController';
const router = Router();

router.post('/create-subscription', crearSuscripcion);


