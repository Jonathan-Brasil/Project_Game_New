import { DataTypes } from 'sequelize';
import bcrypt from 'bcrypt';
import { conn } from '../../config/sequelize.js';

const usuarios = conn.define(
    'usuarios', 
    { 
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: "Nome é obrigatório"
            },
            len: {
                args: [2, 100],
                msg: "Nome deve ter entre 2 e 100 caracteres"
            }
        }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
            args: true,
            msg: "Este e-mail já está cadastrado"
        },
        validate: {
            isEmail: {
                msg: "E-mail deve ter um formato v álido"
            },
            notEmpty: {
                msg: "E-mail é obrigatório"
            }
        }
    },
    userType: {
        type: DataTypes.ENUM('organizador', 'jogador'),
        allowNull: false,
        defaultValue: 'jogador',
        field: 'user_type',
        validate: {
            isIn: {
                args: [['organizador', 'jogador']],
                msg: "Tipo de usuário inválido"
            }
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: "Senha é obrigatória"
            },
            len: {
                args: [6, 255],
                msg: "Senha deve ter pelo menos 6 caracteres"
            }
        }
    }
}, {
    tableName: 'usuarios',
    timestamps: true,
    hooks: {
        beforeSave: async (user) => {
            if (user.changed('password')) {
                try {
                    const saltRounds = 10;
                    user.password = await bcrypt.hash(user.password, saltRounds);
                } catch (error) {
                    throw new Error('Erro ao criptografar senha');
                }
            }
        }
    },
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

usuarios.prototype.comparePassword = async function(candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw new Error('Erro ao comparar senha');
    }
};

usuarios.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());
    delete values.password;
    return values;
};

export default usuarios;
