import { Router } from "express";
import { testAuth, deleteCustomer, tokenizeCard, getCustomerSubscriptions,getCustomerId, getSubscriptionById, getSubscriptionTransactions, cancelSubscription, chargeSubscription, addCardToCustomer, pagoSuscripcion, marcarNotificacionesLeidas, viewNotificaciones, procesarPago} from "../controller/epaycoController.js";



const router = Router();
router.get('/',testAuth);
router.post('/create',tokenizeCard );
router.get('/ver-notificaciones', viewNotificaciones);
router.delete('/deleteCustomer',deleteCustomer);
router.get('/:customerId', getCustomerSubscriptions);
//router.get('/:customers', getCustomerId);
router.get('/view/:subscriptionId', getSubscriptionById);
router.get('/transactions/:transaccionId', getSubscriptionTransactions);
router.delete('/cancel-subscription/:subscriptionId', cancelSubscription);
router.post('/charge/renovate', chargeSubscription);
router.post("/pago-solicitud", procesarPago);
router.post("/add-card", addCardToCustomer);
router.post("/webhook/epayco",pagoSuscripcion);
router.put("/marcar-leido/:id", marcarNotificacionesLeidas);







export default router;
