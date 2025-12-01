import express from "express";
import cors from "cors"
import { errorHandler } from "./middleware/errorHandler.js";
import { conn } from "./config/sequelize.js";

// Importar o modelo User
import User from "./feature/Usuarios/userModel.js";

// Importar as rotas
import userRoutes from "./feature/Usuarios/userRoutes.js";
import eventRoutes from "./feature/Criar_evento/eventRoutes.js";
import teamRoutes from "./feature/Formar_equipe/teamRoutes.js";

const app = express()

conn.sync({ alter: true })

// Permitir integarir com o front-end
app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));

app.use(express.json())

// Usar as Rotas:
app.use('/api/users', userRoutes);
app.use('/api/eventos', eventRoutes);
app.use('/api/equipe', teamRoutes);


//404
app.use((request, response)=>{
    response.status(404).json({mensagem: "Rota não encontrada!"})
})

//Erro handler
app.use(errorHandler)

export default app; 