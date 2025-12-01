import Evento from './eventModel.js';
import Subscription from './subscriptionModel.js';
import Team from '../Formar_equipe/teamModel.js';

// Criar novo evento
export const createEvent = async (req, res) => {
  try {
    const {
      nome,
      jogo,
      data,
      dataFim,
      premio,
      premiacao,
      vagas,
      formato,
      tipoTorneio,
      regras,
      inscricao,
      descricao,
      transmissao,
      patrocinadores,
      organizador,
    } = req.body;

    if (!nome || !jogo || !data || !dataFim || !premio || !vagas || !formato || !tipoTorneio) {
      return res.status(400).json({
        success: false,
        message: 'Campos obrigatórios: nome, jogo, data, dataFim, premio, vagas, formato, tipoTorneio',
      });
    }

    const newEvent = await Evento.create({
      nome,
      jogo,
      data,
      dataFim,
      premio,
      premiacao,
      vagas,
      formato,
      tipoTorneio,
      regras,
      inscricao,
      descricao,
      transmissao,
      patrocinadores,
      organizador: organizador || 'Admin',
      status: 'Inscrições Abertas',
      inscritos: 0,
    });

    res.status(201).json({
      success: true,
      message: 'Evento criado com sucesso',
      event: newEvent,
    });
  } catch (error) {
    console.error('Erro ao criar evento:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao criar evento',
    });
  }
};

// Listar eventos (opcionalmente filtrando por organizador)
export const listEvents = async (req, res) => {
  try {
    const { organizador } = req.query;

    const where = {};
    if (organizador) {
      where.organizador = organizador;
    }

    const eventos = await Evento.findAll({ where });

    res.status(200).json({
      success: true,
      events: eventos,
    });
  } catch (error) {
    console.error('Erro ao listar eventos:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao listar eventos',
    });
  }
};

// Atualizar evento existente
export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Evento.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Evento não encontrado',
      });
    }

    const {
      nome,
      jogo,
      data,
      dataFim,
      premio,
      premiacao,
      vagas,
      formato,
      tipoTorneio,
      regras,
      inscricao,
      descricao,
      transmissao,
      patrocinadores,
      status,
    } = req.body;

    await event.update({
      nome,
      jogo,
      data,
      dataFim,
      premio,
      premiacao,
      vagas,
      formato,
      tipoTorneio,
      regras,
      inscricao,
      descricao,
      transmissao,
      patrocinadores,
      status,
    });

    res.status(200).json({
      success: true,
      message: 'Evento atualizado com sucesso',
      event,
    });
  } catch (error) {
    console.error('Erro ao atualizar evento:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao atualizar evento',
    });
  }
};

// Excluir evento
export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Evento.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Evento não encontrado',
      });
    }

    await event.destroy();

    res.status(200).json({
      success: true,
      message: 'Evento excluído com sucesso',
    });
  } catch (error) {
    console.error('Erro ao excluir evento:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao excluir evento',
    });
  }
};

// Inscrever jogador/equipe em um evento
export const subscribeToEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { jogadorEmail, equipeId } = req.body;

    if (!jogadorEmail) {
      return res.status(400).json({
        success: false,
        message: 'Jogador não identificado.',
      });
    }

    const existingSubscription = await Subscription.findOne({
      where: { jogadorEmail, eventoId: id },
    });

    if (existingSubscription) {
      return res.status(400).json({
        success: false,
        message: 'Você já está inscrito neste evento.',
      });
    }

    const event = await Evento.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Evento não encontrado',
      });
    }

    if (event.inscritos >= event.vagas) {
      return res.status(400).json({
        success: false,
        message: 'Evento lotado. Não há mais vagas disponíveis.',
      });
    }

    event.inscritos += 1;
    if (event.inscritos >= event.vagas) {
      event.status = 'Lotado';
    }

    await event.save();

    let equipeNome = 'Solo';
    if (equipeId) {
      const team = await Team.findByPk(equipeId);
      if (team) {
        equipeNome = team.nome;
      }
    }

    const subscription = await Subscription.create({
      eventoId: id,
      eventoNome: event.nome,
      eventoData: event.data,
      eventoJogo: event.jogo,
      jogadorEmail,
      equipeId: equipeId || null,
      equipeNome,
      status: 'Confirmado',
    });

    return res.status(200).json({
      success: true,
      message: 'Inscrição realizada com sucesso!',
      event,
      subscription,
    });
  } catch (error) {
    console.error('Erro ao inscrever no evento:', error);
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao inscrever no evento.',
    });
  }
};

export const listUserSubscriptions = async (req, res) => {
  try {
    const { jogadorEmail } = req.query;

    if (!jogadorEmail) {
      return res.status(400).json({
        success: false,
        message: 'Jogador não identificado.',
      });
    }

    const subscriptions = await Subscription.findAll({
      where: { jogadorEmail },
      order: [['created_at', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      subscriptions,
    });
  } catch (error) {
    console.error('Erro ao listar inscrições:', error);
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao listar inscrições.',
    });
  }
};

export const cancelSubscription = async (req, res) => {
  try {
    const { id } = req.params;

    const subscription = await Subscription.findByPk(id);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Inscrição não encontrada.',
      });
    }

    const event = await Evento.findByPk(subscription.eventoId);
    if (event) {
      event.inscritos = Math.max(0, event.inscritos - 1);
      if (event.inscritos < event.vagas) {
        event.status = 'Inscrições Abertas';
      }
      await event.save();
    }

    await subscription.destroy();

    return res.status(200).json({
      success: true,
      message: 'Inscrição cancelada com sucesso.',
    });
  } catch (error) {
    console.error('Erro ao cancelar inscrição:', error);
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor ao cancelar inscrição.',
    });
  }
};
