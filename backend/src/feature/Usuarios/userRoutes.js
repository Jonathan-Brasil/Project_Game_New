import express from 'express';
import { registerUser, loginUser, verifyToken } from './userController.js';

const router = express.Router();

/**
 * Rota para cadastrar um novo usuário
 * POST /api/users/register
 * 
 * Body esperado:
 * {
 *   "name": "Nome do usuário",
 *   "email": "email@exemplo.com",
 *   "password": "senha123"
 * }
 */
router.post('/register', registerUser);

/**
 * Rota para autenticar usuário (login)
 * POST /api/users/login
 * 
 * Body esperado:
 * {
 *   "email": "email@exemplo.com",
 *   "password": "senha123"
 * }
 */
router.post('/login', loginUser);

/**
 * Rota de exemplo protegida (requer token JWT)
 * GET /api/users/profile
 * 
 * Headers necessários:
 * Authorization: Bearer <token>
 */
router.get('/profile', verifyToken, (req, res) => {
    res.json({
        success: true,
        message: "Perfil do usuário",
        user: {
            id: req.user.id,
            name: req.user.name,
            email: req.user.email,
            userType: req.user.userType,
            createdAt: req.user.createdAt
        }
    });
});

/**
 * Rota para verificar se o token é válido
 * GET /api/users/verify
 * 
 * Headers necessários:
 * Authorization: Bearer <token>
 */
router.get('/verify', verifyToken, (req, res) => {
    res.json({
        success: true,
        message: "Token válido",
        user: {
            id: req.user.id,
            name: req.user.name,
            email: req.user.email
        }
    });
});

export default router;
