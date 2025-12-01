import { DataTypes } from 'sequelize';
import { conn } from '../../config/sequelize.js';

const Subscription = conn.define(
  'inscricoes',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    eventoId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    eventoNome: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    eventoData: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    eventoJogo: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    jogadorEmail: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    equipeId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    equipeNome: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Solo',
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Confirmado',
    },
  },
  {
    tableName: 'inscricoes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default Subscription;

