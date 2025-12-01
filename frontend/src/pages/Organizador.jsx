import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import '../style/organizador-new.css';
import '../global.css'

export default function Organizador() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('eventos');
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventForm, setEventForm] = useState({
    nome: '',
    jogo: '',
    data: '',
    dataFim: '',
    premio: '',
    premiacao: {
      primeiro: '',
      segundo: '',
      terceiro: ''
    },
    vagas: '',
    formato: '',
    tipoTorneio: '',
    regras: {
      tempoPartida: '',
      mapas: [],
      banPick: false,
      overtime: false,
      substituicoes: ''
    },
    inscricao: {
      taxa: '',
      dataLimite: '',
      requisitos: ''
    },
    descricao: '',
    transmissao: '',
    patrocinadores: []
  });

  const [eventos, setEventos] = useState([]);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const verifyAccess = async () => {
      const storedToken = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!storedToken) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const response = await fetch('http://localhost:3333/api/users/profile', {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
          navigate('/login', { replace: true });
          return;
        }

        if (data.user?.userType !== 'organizador') {
          navigate('/login', { replace: true });
          return;
        }

        localStorage.setItem('userType', data.user.userType);
        setAuthorized(true);
      } catch (error) {
        console.error('Erro ao verificar acesso do organizador:', error);
        navigate('/login', { replace: true });
      }
    };

    verifyAccess();
  }, [navigate]);

  useEffect(() => {
    if (!authorized) return;

    const fetchEventos = async () => {
      try {
        const organizadorEmail = localStorage.getItem('userEmail');

        const baseUrl = 'http://localhost:3333/api/eventos';
        const url = organizadorEmail 
          ? `${baseUrl}?organizador=${encodeURIComponent(organizadorEmail)}`
          : baseUrl;

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok || !data.success) {
          console.error('Erro ao carregar eventos:', data.message);
          return;
        }

        setEventos(data.events || []);
        localStorage.setItem('gameEvents', JSON.stringify(data.events || []));
      } catch (error) {
        console.error('Erro ao buscar eventos:', error);
      }
    };

    fetchEventos();
  }, [authorized]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setEventForm(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setEventForm(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleEditClick = (evento) => {
    setEventForm({
      nome: evento.nome || '',
      jogo: evento.jogo || '',
      data: evento.data ? evento.data.toString().slice(0, 16) : '',
      dataFim: evento.dataFim ? evento.dataFim.toString().slice(0, 16) : '',
      premio: evento.premio || '',
      premiacao: evento.premiacao || { primeiro: '', segundo: '', terceiro: '' },
      vagas: evento.vagas || '',
      formato: evento.formato || '',
      tipoTorneio: evento.tipoTorneio || '',
      regras: evento.regras || {
        tempoPartida: '',
        mapas: [],
        banPick: false,
        overtime: false,
        substituicoes: ''
      },
      inscricao: evento.inscricao || {
        taxa: '',
        dataLimite: '',
        requisitos: ''
      },
      descricao: evento.descricao || '',
      transmissao: evento.transmissao || '',
      patrocinadores: evento.patrocinadores || []
    });
    setEditingEventId(evento.id);
    setActiveTab('criar');
  };

  const handleDeleteClick = async (id) => {
    const confirmar = window.confirm('Tem certeza que deseja excluir este evento?');
    if (!confirmar) return;

    try {
      const response = await fetch(`http://localhost:3333/api/eventos/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || 'Erro ao excluir evento.');
        return;
      }

      const updatedEvents = eventos.filter(ev => ev.id !== id);
      setEventos(updatedEvents);
      localStorage.setItem('gameEvents', JSON.stringify(updatedEvents));
      alert('Evento excluído com sucesso!');
    } catch (error) {
      console.error('Erro ao excluir evento:', error);
      alert('Erro ao se conectar ao servidor. Tente novamente mais tarde.');
    }
  };
  
  const handleMapaChange = (mapa) => {
    setEventForm(prev => ({
      ...prev,
      regras: {
        ...prev.regras,
        mapas: prev.regras.mapas.includes(mapa)
          ? prev.regras.mapas.filter(m => m !== mapa)
          : [...prev.regras.mapas, mapa]
      }
    }));
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();

    try {
      const organizadorEmail = localStorage.getItem('userEmail');

      const bodyToSend = {
        ...eventForm,
        organizador: organizadorEmail || undefined,
      };

      const isEditing = !!editingEventId;
      const url = isEditing
        ? `http://localhost:3333/api/eventos/${editingEventId}`
        : 'http://localhost:3333/api/eventos';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bodyToSend),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || (isEditing ? 'Erro ao atualizar evento.' : 'Erro ao criar evento.'));
        return;
      }

      const savedEvent = {
        ...data.event,
        inscritos: data.event.inscritos ?? 0,
        status: data.event.status ?? 'Inscrições Abertas',
      };

      let updatedEvents;
      if (isEditing) {
        updatedEvents = eventos.map(ev => (ev.id === editingEventId ? savedEvent : ev));
      } else {
        updatedEvents = [...eventos, savedEvent];
      }

      setEventos(updatedEvents);
      localStorage.setItem('gameEvents', JSON.stringify(updatedEvents));

      setEventForm({
      nome: '',
      jogo: '',
      data: '',
      dataFim: '',
      premio: '',
      premiacao: {
        primeiro: '',
        segundo: '',
        terceiro: ''
      },
      vagas: '',
      formato: '',
      tipoTorneio: '',
      regras: {
        tempoPartida: '',
        mapas: [],
        banPick: false,
        overtime: false,
        substituicoes: ''
      },
      inscricao: {
        taxa: '',
        dataLimite: '',
        requisitos: ''
      },
      descricao: '',
      transmissao: '',
      patrocinadores: []
    });
    setEditingEventId(null);
    alert(isEditing ? 'Evento atualizado com sucesso!' : 'Evento criado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar evento:', error);
      alert('Erro ao se conectar ao servidor. Tente novamente mais tarde.');
    }
  };

  return (
    <>
      <Header />
      <main className="organizador-main">
        <div className="organizador-header">
          <h1>Painel do Organizador</h1>
          <p>Crie e gerencie eventos de jogos, torneios e campeonatos</p>
        </div>

        <div className="organizador-container">
          <nav className="organizador-nav">
            <button className={`nav-btn ${activeTab === 'eventos' ? 'active' : ''}`} onClick={() => setActiveTab('eventos')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 2V5M16 2V5M3.5 9.09H20.5M21 8.5V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Meus Eventos
            </button>
            <button className={`nav-btn ${activeTab === 'criar' ? 'active' : ''}`} onClick={() => setActiveTab('criar')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Criar Evento
            </button>
            <button className={`nav-btn ${activeTab === 'participantes' ? 'active' : ''}`}onClick={() => setActiveTab('participantes')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 21V19A4 4 0 0 0 13 15H5A4 4 0 0 0 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M23 21V19A4 4 0 0 0 16 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 3.13A4 4 0 0 1 16 11.87" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Participantes
            </button>
          </nav>

          <div className="organizador-content">
            {activeTab === 'eventos' && (
              <div className="eventos-section">
                <h2>Meus Eventos</h2>
                <div className="eventos-grid">
                  {eventos.map(evento => (
                    <div key={evento.id} className="evento-card">
                      <div className="evento-header">
                        <h3>{evento.nome}</h3>
                        <span className={`status ${evento.status.toLowerCase()}`}>
                          {evento.status}
                        </span>
                      </div>
                      <div className="evento-info">
                        <p><strong>Jogo:</strong> {evento.jogo}</p>
                        <p><strong>Data:</strong> {evento.data}</p>
                        <p><strong>Prêmio:</strong> {evento.premio}</p>
                        <p><strong>Inscritos:</strong> {evento.inscritos}/{evento.vagas}</p>
                      </div>
                      <div className="evento-actions">
                        <button className="edit-btn" onClick={() => handleEditClick(evento)}>Editar</button>
                        <button className="delete-btn" onClick={() => handleDeleteClick(evento.id)}>Excluir</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'criar' && (
              <div className="criar-section">
                <h2>Criar Novo Evento</h2>
                <form className="event-form" onSubmit={handleCreateEvent}>
                  {/* Informações Básicas */}
                  <div className="form-section">
                    <h3>Informações Básicas</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Nome do Evento</label>
                        <input type="text" name="nome"value={eventForm.nome}onChange={handleInputChange}placeholder="Digite o nome do evento"required
                        />
                      </div>
                      <div className="form-group">
                        <label>Jogo</label>
                        <select name="jogo"value={eventForm.jogo}onChange={handleInputChange}required
                        >
                          <option value="">Selecione o jogo</option>
                          <option value="League of Legends">League of Legends</option>
                          <option value="CS:GO">CS:GO</option>
                          <option value="Valorant">Valorant</option>
                          <option value="Dota 2">Dota 2</option>
                          <option value="Fortnite">Fortnite</option>
                          <option value="Rocket League">Rocket League</option>
                          <option value="Overwatch 2">Overwatch 2</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Data de Início</label>
                        <input  type="datetime-local"  name="data" value={eventForm.data} onChange={handleInputChange} required
                        />
                      </div>
                      <div className="form-group">
                        <label>Data de Término</label>
                        <input type="datetime-local" name="dataFim"value={eventForm.dataFim}onChange={handleInputChange}required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Formato e Estrutura */}
                  <div className="form-section">
                    <h3>Formato e Estrutura</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Tipo de Torneio</label>
                        <select   name="tipoTorneio"  value={eventForm.tipoTorneio}  onChange={handleInputChange}  required>
                          <option value="">Selecione o tipo</option>
                          <option value="Individual">Individual</option>
                          <option value="Equipe">Equipe</option>
                          <option value="Dupla">Dupla</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Formato</label>
                        <select  name="formato" value={eventForm.formato} onChange={handleInputChange} required>
                          <option>Selecione o formato</option>
                          <option value="Eliminação Simples">Eliminação Simples</option>
                          <option value="Eliminação Dupla">Eliminação Dupla</option>
                          <option value="Round Robin">Round Robin</option>
                          <option value="Suíço">Suíço</option>
                          <option value="Liga">Liga</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Número de Vagas</label>
                        <input  type="number"  name="vagas" value={eventForm.vagas} onChange={handleInputChange} placeholder="Ex: 32" min="2" max="256" required
                        />
                      </div>
                      <div className="form-group">
                        <label>Tempo por Partida (minutos)</label>
                        <input  type="number"  name="regras.tempoPartida" value={eventForm.regras.tempoPartida} onChange={handleInputChange} placeholder="Ex: 90"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Premiação */}
                  <div className="form-section">
                    <h3>Premiação</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Prêmio Total</label>
                        <input type="text" name="premio"value={eventForm.premio}onChange={handleInputChange}placeholder="Ex: R$ 10.000"required
                        />
                      </div>
                    </div>
                    
                    <div className="form-row three-cols">
                      <div className="form-group">
                        <label>1º Lugar</label>
                        <input  type="text"  name="premiacao.primeiro" value={eventForm.premiacao.primeiro} onChange={handleInputChange} placeholder="Ex: R$ 5.000"
                        />
                      </div>
                      <div className="form-group">
                        <label>2º Lugar</label>
                        <input type="text" name="premiacao.segundo"value={eventForm.premiacao.segundo}onChange={handleInputChange}placeholder="Ex: R$ 3.000"
                        />
                      </div>
                      <div className="form-group">
                        <label>3º Lugar</label>
                        <input type="text" name="premiacao.terceiro"value={eventForm.premiacao.terceiro}onChange={handleInputChange}placeholder="Ex: R$ 2.000"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Regras Específicas */}
                  <div className="form-section">
                    <h3>Regras Específicas</h3>
                    
                    {eventForm.jogo === 'CS:GO' && (
                      <div className="mapas-section">
                        <label>Mapas Permitidos</label>
                        <div className="mapas-grid">
                          {['Dust2', 'Mirage', 'Inferno', 'Cache', 'Overpass', 'Nuke', 'Train'].map(mapa => (
                            <label key={mapa} className="mapa-checkbox">
                              <input 
                                type="checkbox" 
                                checked={eventForm.regras.mapas.includes(mapa)}
                                onChange={() => handleMapaChange(mapa)}
                              />
                              {mapa}
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {eventForm.jogo === 'Valorant' && (
                      <div className="mapas-section">
                        <label>Mapas Permitidos</label>
                        <div className="mapas-grid">
                          {['Bind', 'Haven', 'Split', 'Ascent', 'Icebox', 'Breeze', 'Fracture', 'Pearl'].map(mapa => (
                            <label key={mapa} className="mapa-checkbox">
                              <input 
                                type="checkbox" 
                                checked={eventForm.regras.mapas.includes(mapa)}
                                onChange={() => handleMapaChange(mapa)}
                              />
                              {mapa}
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="form-row">
                      <div className="form-group checkbox-group">
                        <label className="checkbox-label">
                          <input 
                            type="checkbox" 
                            name="regras.banPick"
                            checked={eventForm.regras.banPick}
                            onChange={handleInputChange}
                          />
                          Sistema Ban/Pick
                        </label>
                      </div>
                      <div className="form-group checkbox-group">
                        <label className="checkbox-label">
                          <input 
                            type="checkbox" 
                            name="regras.overtime"
                            checked={eventForm.regras.overtime}
                            onChange={handleInputChange}
                          />
                          Overtime Permitido
                        </label>
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Regras de Substituição</label>
                      <textarea 
                        name="regras.substituicoes"
                        value={eventForm.regras.substituicoes}
                        onChange={handleInputChange}
                        placeholder="Descreva as regras para substituição de jogadores"
                        rows="3"
                      ></textarea>
                    </div>
                  </div>

                  {/* Inscrições */}
                  <div className="form-section">
                    <h3>Inscrições</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Taxa de Inscrição</label>
                        <input 
                          type="text" 
                          name="inscricao.taxa"
                          value={eventForm.inscricao.taxa}
                          onChange={handleInputChange}
                          placeholder="Ex: R$ 50,00 (deixe vazio se gratuito)"
                        />
                      </div>
                      <div className="form-group">
                        <label>Data Limite para Inscrições</label>
                        <input 
                          type="datetime-local" 
                          name="inscricao.dataLimite"
                          value={eventForm.inscricao.dataLimite}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Requisitos para Participação</label>
                      <textarea 
                        name="inscricao.requisitos"
                        value={eventForm.inscricao.requisitos}
                        onChange={handleInputChange}
                        placeholder="Ex: Rank mínimo, idade, região, etc."
                        rows="3"
                      ></textarea>
                    </div>
                  </div>

                  {/* Transmissão */}
                  <div className="form-section">
                    <h3>Transmissão e Mídia</h3>
                    <div className="form-group">
                      <label>Link de Transmissão</label>
                      <input 
                        type="url" 
                        name="transmissao"
                        value={eventForm.transmissao}
                        onChange={handleInputChange}
                        placeholder="Ex: https://twitch.tv/seucanal"
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Descrição Geral</label>
                    <textarea 
                      name="descricao"
                      value={eventForm.descricao}
                      onChange={handleInputChange}
                      placeholder="Descreva detalhes gerais do evento, história, objetivos, etc."
                      rows="4"
                    ></textarea>
                  </div>
                  
                  <button type="submit" className="criar-evento-btn">
                    Criar Evento
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'participantes' && (
              <div className="participantes-section">
                <h2>Participantes dos Eventos</h2>
                <div className="participantes-list">
                  <div className="evento-participantes">
                    <h3>Championship League 2024</h3>
                    <div className="participantes-grid">
                      <div className="participante-card">
                        <h4>Team Alpha</h4>
                        <p>Líder: João Silva</p>
                        <p>Membros: 5</p>
                        <span className="status confirmado">Confirmado</span>
                      </div>
                      <div className="participante-card">
                        <h4>Pro Gamers</h4>
                        <p>Líder: Maria Santos</p>
                        <p>Membros: 5</p>
                        <span className="status pendente">Pendente</span>
                      </div>
                      <div className="participante-card">
                        <h4>Elite Squad</h4>
                        <p>Líder: Pedro Costa</p>
                        <p>Membros: 5</p>
                        <span className="status confirmado">Confirmado</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
