import express from 'express';
import { createTeam, getMyTeam, updateTeam, deleteTeam } from './teamController.js';

const router = express.Router();

// POST /api/equipe/criar
router.post('/criar', createTeam);

// GET /api/equipe/minha?jogadorEmail=
router.get('/minha', getMyTeam);

// PUT /api/equipe/:id
router.put('/:id', updateTeam);

// DELETE /api/equipe/:id
router.delete('/:id', deleteTeam);

export default router;

