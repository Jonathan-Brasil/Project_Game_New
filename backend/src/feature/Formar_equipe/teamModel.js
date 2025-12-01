import { DataTypes } from 'sequelize';
import { conn } from '../../config/sequelize.js';

const Team = conn.define(
  'equipes',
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
    membros: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    jogadorEmail: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    tableName: 'equipes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default Team;

