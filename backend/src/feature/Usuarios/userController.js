import User from './userModel.js';
import jwt from 'jsonwebtoken';

// Chave secreta para JWT (em produção, deve vir de variável de ambiente)
const JWT_SECRET = process.env.JWT_SECRET || 'sua_chave_secreta_super_segura';

/**
 * Controller para cadastrar um novo usuário
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
export const registerUser = async (req, res) => {
    try {
        const { name, email, password, userType } = req.body;

        // Validação básica dos campos obrigatórios
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Todos os campos são obrigatórios (name, email, password)"
            });
        }

        const allowedTypes = ['organizador', 'jogador'];
        const normalizedType = userType?.toLowerCase();

        if (!normalizedType || !allowedTypes.includes(normalizedType)) {
            return res.status(400).json({
                success: false,
                message: "Tipo de usuário inválido. Escolha entre organizador ou jogador."
            });
        }

        // Verifica se o e-mail já existe
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Este e-mail já está cadastrado"
            });
        }

        // Cria o novo usuário
        const newUser = await User.create({
            name,
            email,
            password,
            userType: normalizedType
        });

        // Retorna sucesso sem a senha
        res.status(201).json({
            success: true,
            message: "Usuário cadastrado com sucesso",
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                userType: newUser.userType,
                createdAt: newUser.createdAt
            }
        });

    } catch (error) {
        console.error('Erro no cadastro:', error);
        
        // Trata erros de validação do Sequelize
        if (error.name === 'SequelizeValidationError') {
            const messages = error.errors.map(err => err.message);
            return res.status(400).json({
                success: false,
                message: "Dados inválidos",
                errors: messages
            });
        }

        // Trata erro de e-mail duplicado
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                success: false,
                message: "Este e-mail já está cadastrado"
            });
        }

        res.status(500).json({
            success: false,
            message: "Erro interno do servidor"
        });
    }
};

/**
 * Controller para autenticar usuário (login)
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
export const loginUser = async (req, res) => {
    try {
        const { email, password, userType } = req.body;

        // Validação básica dos campos obrigatórios
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "E-mail e senha são obrigatórios"
            });
        }

        const allowedTypes = ['organizador', 'jogador'];
        const requestedType = userType?.toLowerCase();

        if (!requestedType || !allowedTypes.includes(requestedType)) {
            return res.status(400).json({
                success: false,
                message: "Selecione o tipo de conta que deseja acessar (organizador ou jogador)."
            });
        }

        // Busca o usuário pelo e-mail
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Nenhuma conta foi encontrada com este e-mail."
            });
        }

        // Compara a senha fornecida com a senha criptografada
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Senha incorreta. Tente novamente."
            });
        }

        if (user.userType !== requestedType) {
            return res.status(403).json({
                success: false,
                reason: "ROLE_MISMATCH",
                message: `Esta conta está cadastrada como ${user.userType === 'organizador' ? 'Organizador' : 'Jogador'}. Selecione o tipo correto para acessar.`
            });
        }

        // Gera o token JWT
        const token = jwt.sign(
            { 
                id: user.id, 
                email: user.email,
                name: user.name,
                userType: user.userType
            },
            JWT_SECRET,
            { 
                expiresIn: '24h' // Token expira em 24 horas
            }
        );

        // Retorna sucesso com token
        res.status(200).json({
            success: true,
            message: "Login realizado com sucesso",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                userType: user.userType
            }
        });

    } catch (error) {
        console.error('Erro no login:', error);
        res.status(500).json({
            success: false,
            message: "Erro interno do servidor"
        });
    }
};

/**
 * Middleware para verificar token JWT
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @param {Function} next - Next function
 */
export const verifyToken = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Token de acesso não fornecido"
            });
        }

        // Verifica o token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Busca o usuário no banco
        const user = await User.findByPk(decoded.id);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Token inválido"
            });
        }

        // Adiciona o usuário ao request para uso em outras rotas
        req.user = user;
        next();

    } catch (error) {
        console.error('Erro na verificação do token:', error);
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: "Token inválido"
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: "Token expirado"
            });
        }

        res.status(500).json({
            success: false,
            message: "Erro interno do servidor"
        });
    }
};
