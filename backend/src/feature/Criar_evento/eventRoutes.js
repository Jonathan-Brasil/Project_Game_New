import express from 'express';
import {
  createEvent,
  listEvents,
  updateEvent,
  deleteEvent,
  subscribeToEvent,
  listUserSubscriptions,
  cancelSubscription,
} from './eventController.js';

const router = express.Router();

// Rota para criar evento
// POST /api/eventos
router.post('/', createEvent);

// Rota para listar eventos (com filtro opcional por organizador)
// GET /api/eventos?organizador=<identificador>
router.get('/', listEvents);

// Listar inscrições do jogador
// GET /api/eventos/inscricoes?jogadorEmail=
router.get('/inscricoes', listUserSubscriptions);

// Cancelar uma inscrição
// DELETE /api/eventos/inscricoes/:id
router.delete('/inscricoes/:id', cancelSubscription);

// Atualizar evento
// PUT /api/eventos/:id
router.put('/:id', updateEvent);

// Excluir evento
// DELETE /api/eventos/:id
router.delete('/:id', deleteEvent);

// Inscrever jogador/equipe em um evento
// POST /api/eventos/:id/inscrever
router.post('/:id/inscrever', subscribeToEvent);

export default router;
