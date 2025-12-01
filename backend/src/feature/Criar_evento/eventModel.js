import { DataTypes } from 'sequelize';
import { conn } from '../../config/sequelize.js';

// Modelo de Evento
const Evento = conn.define(
  'eventos',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    nome: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    jogo: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    data: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    dataFim: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    premio: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    premiacao: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    vagas: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    formato: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    tipoTorneio: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    regras: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    inscricao: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    transmissao: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    patrocinadores: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    inscritos: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Inscrições Abertas',
    },
    organizador: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: 'eventos',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default Evento;
