import Team from './teamModel.js';

export const createTeam = async (req, res) => {
  try {
    const { nome, membros, jogadorEmail } = req.body;

    if (!jogadorEmail) {
      return res.status(400).json({
        success: false,
        message: 'Jogador não identificado.',
      });
    }

    if (!nome || !Array.isArray(membros) || membros.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Nome da equipe e pelo menos um membro são obrigatórios.',
      });
    }

    // Regra: apenas uma equipe por jogador
    const existingTeam = await Team.findOne({ where: { jogadorEmail } });
    if (existingTeam) {
      return res.status(400).json({
        success: false,
        message: 'Você já possui uma equipe cadastrada.',
      });
    }

    const team = await Team.create({
      nome,
      membros,
      jogadorEmail,
    });

    return res.status(201).json({
      success: true,
      message: 'Equipe criada com sucesso!',
      team,
    });
  } catch (error) {
    console.error('Erro ao criar equipe:', error);
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao criar equipe.',
    });
  }
};

export const getMyTeam = async (req, res) => {
  try {
    const { jogadorEmail } = req.query;

    if (!jogadorEmail) {
      return res.status(400).json({
        success: false,
        message: 'Jogador não identificado.',
      });
    }

    const team = await Team.findOne({ where: { jogadorEmail } });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Nenhuma equipe encontrada para este jogador.',
      });
    }

    return res.status(200).json({
      success: true,
      team,
    });
  } catch (error) {
    console.error('Erro ao buscar equipe:', error);
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao buscar equipe.',
    });
  }
};

export const updateTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, membros } = req.body;

    const team = await Team.findByPk(id);
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Equipe não encontrada.',
      });
    }

    if (!nome || !Array.isArray(membros) || membros.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Nome da equipe e pelo menos um membro são obrigatórios.',
      });
    }

    await team.update({ nome, membros });

    return res.status(200).json({
      success: true,
      message: 'Equipe atualizada com sucesso!',
      team,
    });
  } catch (error) {
    console.error('Erro ao atualizar equipe:', error);
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao atualizar equipe.',
    });
  }
};

export const deleteTeam = async (req, res) => {
  try {
    const { id } = req.params;

    const team = await Team.findByPk(id);
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Equipe não encontrada.',
      });
    }

    await team.destroy();

    return res.status(200).json({
      success: true,
      message: 'Equipe excluída com sucesso!',
    });
  } catch (error) {
    console.error('Erro ao excluir equipe:', error);
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao excluir equipe.',
    });
  }
};

