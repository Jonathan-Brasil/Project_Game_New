import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import '../style/jogador-new.css';

export default function Jogador() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('eventos');
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [teamName, setTeamName] = useState('');
  const [teamMembers, setTeamMembers] = useState(['']);
  const [createdTeam, setCreatedTeam] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState(null);

  const [eventos, setEventos] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [userError, setUserError] = useState('');
  const [inscricoes, setInscricoes] = useState([]);
  const [loadingInscricoes, setLoadingInscricoes] = useState(false);
  const [inscricoesError, setInscricoesError] = useState('');

  const loadEvents = useCallback(() => {
    const savedEvents = localStorage.getItem('gameEvents');
    if (savedEvents) {
      const parsedEvents = JSON.parse(savedEvents);
      const availableEvents = parsedEvents.map(event => ({
        ...event,
        vagas: parseInt(event.vagas) || 32,
        premio: event.premio || 'A definir'
      }));
      setEventos(availableEvents);
    } else {
      setEventos([]);
    }
  }, []);

  const loadUserProfile = useCallback(async () => {
    try {
      const storedToken = localStorage.getItem('token') || sessionStorage.getItem('token');

      if (!storedToken) {
        setLoadingUser(false);
        navigate('/login', { replace: true });
        return;
      }

      const response = await fetch('http://localhost:3333/api/users/profile', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${storedToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setUserError(data.message || 'Não foi possível carregar os dados do usuário.');
        setLoadingUser(false);
        navigate('/login', { replace: true });
        return;
      }

      if (data.user?.userType !== 'jogador') {
        setUserError('Você não tem permissão para acessar o painel do jogador.');
        setLoadingUser(false);
        navigate('/login', { replace: true });
        return;
      }

      localStorage.setItem('userType', data.user.userType);
      setUserProfile(data.user);
      setLoadingUser(false);
    } catch (error) {
      console.error('Erro ao buscar perfil do usuário:', error);
      setUserError('Erro ao buscar perfil do usuário.');
      setLoadingUser(false);
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  const loadMyTeam = useCallback(async () => {
    try {
      const jogadorEmail = localStorage.getItem('userEmail');
      if (!jogadorEmail) return;

      const response = await fetch(`http://localhost:3333/api/equipe/minha?jogadorEmail=${encodeURIComponent(jogadorEmail)}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        return;
      }

      const team = data.team;
      setCreatedTeam({
        id: team.id,
        name: team.nome,
        members: team.membros || [],
        createdAt: new Date(team.created_at).toLocaleDateString('pt-BR'),
        status: 'Ativa',
      });
    } catch (error) {
      console.error('Erro ao carregar equipe do jogador:', error);
    }
  }, []);

  const loadInscriptions = useCallback(async () => {
    try {
      const jogadorEmail = localStorage.getItem('userEmail');
      if (!jogadorEmail) {
        setInscricoes([]);
        return;
      }

      setLoadingInscricoes(true);
      setInscricoesError('');

      const response = await fetch(`http://localhost:3333/api/eventos/inscricoes?jogadorEmail=${encodeURIComponent(jogadorEmail)}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        setInscricoes([]);
        setInscricoesError(data.message || 'Não foi possível carregar as inscrições.');
        setLoadingInscricoes(false);
        return;
      }

      setInscricoes(data.subscriptions || []);
      setLoadingInscricoes(false);
    } catch (error) {
      console.error('Erro ao carregar inscrições do jogador:', error);
      setInscricoesError('Erro ao carregar inscrições do jogador.');
      setLoadingInscricoes(false);
    }
  }, []);

  useEffect(() => {
    const tipo = localStorage.getItem('userType');
    if (tipo && tipo !== 'jogador') {
      navigate('/login', { replace: true });
      return;
    }

    loadEvents();

    const handleStorageChange = () => {
      loadEvents();
    };

    window.addEventListener('storage', handleStorageChange);

    const interval = setInterval(loadEvents, 1000);

    loadUserProfile();
    loadMyTeam();
    loadInscriptions();

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [loadEvents, loadUserProfile, loadMyTeam, loadInscriptions, navigate]);

  const handleEventSelect = (eventId) => {
    if (selectedEvents.includes(eventId)) {
      setSelectedEvents(selectedEvents.filter(id => id !== eventId));
    } else {
      setSelectedEvents([...selectedEvents, eventId]);
    }
  };

  const handleConfirmarInscricoes = async () => {
    if (selectedEvents.length === 0) return;

    const jogadorEmail = localStorage.getItem('userEmail');
    if (!jogadorEmail) {
      alert('Não foi possível identificar o jogador logado. Faça login novamente.');
      return;
    }

    try {
      const updatedEventos = [...eventos];

      for (const eventId of selectedEvents) {
        const response = await fetch(`http://localhost:3333/api/eventos/${eventId}/inscrever`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            jogadorEmail,
            equipeId: createdTeam ? createdTeam.id : null,
          }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          alert(data.message || 'Erro ao inscrever em um dos eventos.');
          continue;
        }

        const updated = data.event;
        const index = updatedEventos.findIndex(e => e.id === updated.id);
        if (index !== -1) {
          updatedEventos[index] = {
            ...updatedEventos[index],
            inscritos: updated.inscritos,
            status: updated.status,
          };
        }
      }

      setEventos(updatedEventos);
      localStorage.setItem('gameEvents', JSON.stringify(updatedEventos));
      setSelectedEvents([]);
      await loadInscriptions();
      loadEvents();
      alert('Inscrições realizadas (quando possível) para os eventos selecionados.');
    } catch (error) {
      console.error('Erro ao confirmar inscrições:', error);
      alert('Erro ao se conectar ao servidor. Tente novamente mais tarde.');
    }
  };

  const addTeamMember = () => {
    setTeamMembers([...teamMembers, '']);
  };

  const updateTeamMember = (index, value) => {
    const newMembers = [...teamMembers];
    newMembers[index] = value;
    setTeamMembers(newMembers);
  };

  const removeTeamMember = (index) => {
    if (teamMembers.length > 1) {
      setTeamMembers(teamMembers.filter((_, i) => i !== index));
    }
  };

  const handleCreateTeam = async () => {
    const userType = localStorage.getItem('userType');

    if (userType !== 'jogador') {
      alert('Apenas jogadores podem criar equipes.');
      return;
    }

    if (!teamName.trim()) {
      alert('Por favor, digite o nome da equipe');
      return;
    }

    const validMembers = teamMembers.filter(member => member.trim() !== '');
    if (validMembers.length === 0) {
      alert('Por favor, adicione pelo menos um membro à equipe');
      return;
    }

    const jogadorEmail = localStorage.getItem('userEmail');
    if (!jogadorEmail) {
      alert('Não foi possível identificar o jogador logado. Faça login novamente.');
      return;
    }

    try {
      const isEditing = !!editingTeamId;
      const url = isEditing
        ? `http://localhost:3333/api/equipe/${editingTeamId}`
        : 'http://localhost:3333/api/equipe/criar';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nome: teamName.trim(),
          membros: validMembers,
          jogadorEmail,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || (isEditing ? 'Erro ao atualizar equipe.' : 'Erro ao criar equipe.'));
        return;
      }

      const created = {
        id: data.team.id,
        name: data.team.nome,
        members: data.team.membros,
        createdAt: new Date(data.team.created_at).toLocaleDateString('pt-BR'),
        status: 'Ativa',
      };

      setCreatedTeam(created);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);

      setTeamName('');
      setTeamMembers(['']);

      setEditingTeamId(null);
      setTimeout(() => setActiveTab('minha-equipe'), 1500);
    } catch (error) {
      console.error('Erro ao criar equipe:', error);
      alert('Erro ao se conectar ao servidor. Tente novamente mais tarde.');
    }
  };

  const handleEditTeamClick = () => {
    if (!createdTeam) return;

    setTeamName(createdTeam.name || '');
    setTeamMembers(createdTeam.members && createdTeam.members.length > 0 ? createdTeam.members : ['']);
    setEditingTeamId(createdTeam.id);
    setActiveTab('equipe');
  };

  const handleDeleteTeamClick = async () => {
    if (!createdTeam) return;
    const confirmar = window.confirm('Tem certeza que deseja excluir esta equipe?');
    if (!confirmar) return;

    try {
      const response = await fetch(`http://localhost:3333/api/equipe/${createdTeam.id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || 'Erro ao excluir equipe.');
        return;
      }

      setCreatedTeam(null);
      setTeamName('');
      setTeamMembers(['']);
      setEditingTeamId(null);
      alert('Equipe excluída com sucesso!');
    } catch (error) {
      console.error('Erro ao excluir equipe:', error);
      alert('Erro ao se conectar ao servidor. Tente novamente mais tarde.');
    }
  };

  const handleCancelarInscricao = async (inscricaoId, eventoId) => {
    const confirmar = window.confirm('Deseja realmente cancelar esta inscrição?');
    if (!confirmar) return;

    try {
      const response = await fetch(`http://localhost:3333/api/eventos/inscricoes/${inscricaoId}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || 'Erro ao cancelar inscrição.');
        return;
      }

      setEventos(prevEventos => {
        const atualizados = prevEventos.map(evento => {
          if (evento.id !== eventoId) return evento;
          const novosInscritos = Math.max(0, (evento.inscritos || 0) - 1);
          return {
            ...evento,
            inscritos: novosInscritos,
            status: novosInscritos < (evento.vagas || 0) ? 'Inscrições Abertas' : evento.status,
          };
        });
        localStorage.setItem('gameEvents', JSON.stringify(atualizados));
        return atualizados;
      });

      await loadInscriptions();
      alert('Inscrição cancelada com sucesso.');
    } catch (error) {
      console.error('Erro ao cancelar inscrição:', error);
      alert('Erro ao cancelar inscrição. Tente novamente mais tarde.');
    }
  };

  return (
    <>
      <Header />
      <main className="jogador-main">
        <div className="jogador-header">
          <h1>Painel do Jogador</h1>
          <p>Cadastre-se em eventos, forme equipes e participe de competições</p>
          <div className="jogador-user-info">
            {loadingUser && <span>Carregando dados do usuário...</span>}
            {!loadingUser && userError && (
              <span className="user-error">{userError}</span>
            )}
            {!loadingUser && userProfile && (
              <span className="user-name">Bem-vindo, {userProfile.name} ({userProfile.email})</span>
            )}
          </div>
        </div>

        <div className="jogador-container">
          <nav className="jogador-nav">
            <button 
              className={`nav-btn ${activeTab === 'eventos' ? 'active' : ''}`}
              onClick={() => setActiveTab('eventos')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 2V5M16 2V5M3.5 9.09H20.5M21 8.5V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Eventos Disponíveis
            </button>
            <button 
              className={`nav-btn ${activeTab === 'equipe' ? 'active' : ''}`}
              onClick={() => setActiveTab('equipe')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 21V19A4 4 0 0 0 13 15H5A4 4 0 0 0 1 19V21M9 11A4 4 0 1 0 9 3A4 4 0 0 0 9 11ZM23 21V19A4 4 0 0 0 16 15.13M16 3.13A4 4 0 0 1 16 11.87" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Formar Equipe
            </button>
            <button 
              className={`nav-btn ${activeTab === 'minha-equipe' ? 'active' : ''}`}
              onClick={() => setActiveTab('minha-equipe')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Minha Equipe
            </button>
            <button 
              className={`nav-btn ${activeTab === 'inscricoes' ? 'active' : ''}`}
              onClick={() => setActiveTab('inscricoes')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 11H15M9 15H15M17 21L12 16L7 21V5A2 2 0 0 1 9 3H15A2 2 0 0 1 17 5V21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Minhas Inscrições
            </button>
          </nav>

          <div className="jogador-content">
            {activeTab === 'eventos' && (
              <div className="eventos-section">
                <h2>Eventos Disponíveis</h2>
                <div className="eventos-grid">
                  {eventos.length > 0 ? eventos.map(evento => (
                    <div key={evento.id} className={`evento-card ${evento.status === 'Lotado' ? 'disabled' : ''}`}>
                      <div className="evento-header">
                        <h3>{evento.nome}</h3>
                        <span className={`status ${evento.status === 'Lotado' ? 'lotado' : 'aberto'}`}>
                          {evento.status}
                        </span>
                      </div>
                      <div className="evento-info">
                        <p><strong>Jogo:</strong> {evento.jogo}</p>
                        <p><strong>Data:</strong> {new Date(evento.data).toLocaleDateString('pt-BR') || evento.data}</p>
                        <p><strong>Prêmio:</strong> {evento.premio}</p>
                        <p><strong>Vagas:</strong> {evento.inscritos}/{evento.vagas}</p>
                        <p><strong>Formato:</strong> {evento.formato}</p>
                        {evento.organizador && <p><strong>Organizador:</strong> {evento.organizador}</p>}
                      </div>
                      <button 
                        className={`inscricao-btn ${selectedEvents.includes(evento.id) ? 'selected' : ''}`}
                        onClick={() => handleEventSelect(evento.id)}
                        disabled={evento.status === 'Lotado'}
                      >
                        {selectedEvents.includes(evento.id) ? 'Selecionado' : 'Selecionar'}
                      </button>
                    </div>
                  )) : (
                    <div className="no-events">
                      <div className="empty-state">
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M8 2V5M16 2V5M3.5 9.09H20.5M21 8.5V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <h3>Nenhum evento disponível</h3>
                        <p>Ainda não há eventos criados pelos organizadores. Aguarde novos torneios serem anunciados!</p>
                      </div>
                    </div>
                  )}
                </div>
                {selectedEvents.length > 0 && (
                  <div className="inscricao-summary">
                    <h3>Eventos Selecionados: {selectedEvents.length}</h3>
                    <button className="confirmar-inscricao" onClick={handleConfirmarInscricoes}>
                      Confirmar Inscrições
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'equipe' && (
              <div className="equipe-section">
                <h2>Formar Equipe</h2>
                <div className="equipe-form">
                  <div className="form-group">
                    <label>Nome da Equipe</label>
                    <input 
                      type="text" 
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="Digite o nome da sua equipe"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Membros da Equipe</label>
                    {teamMembers.map((member, index) => (
                      <div key={index} className="member-input">
                        <input 
                          type="text" 
                          value={member}
                          onChange={(e) => updateTeamMember(index, e.target.value)}
                          placeholder={`Membro ${index + 1}`}
                        />
                        {teamMembers.length > 1 && (
                          <button 
                            type="button" 
                            className="remove-member"
                            onClick={() => removeTeamMember(index)}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    <button type="button" className="add-member" onClick={addTeamMember}>
                      + Adicionar Membro
                    </button>
                  </div>
                  
                  <button className="criar-equipe" onClick={handleCreateTeam}>
                    Criar Equipe
                  </button>
                  
                  {showSuccess && (
                    <div className="success-message">
                      ✅ Equipe criada com sucesso!
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'minha-equipe' && (
              <div className="minha-equipe-section">
                <h2>Minha Equipe</h2>
                {createdTeam ? (
                  <div className="equipe-criada">
                    <div className="equipe-card">
                      <div className="equipe-header">
                        <h3>{createdTeam.name}</h3>
                        <span className={`status ${createdTeam.status.toLowerCase()}`}>
                          {createdTeam.status}
                        </span>
                      </div>
                      <div className="equipe-info">
                        <p><strong>Criada em:</strong> {createdTeam.createdAt}</p>
                        <p><strong>Número de membros:</strong> {createdTeam.members.length}</p>
                      </div>
                      <div className="membros-list">
                        <h4>Membros:</h4>
                        <ul>
                          {createdTeam.members.map((member, index) => (
                            <li key={index} className="membro-item">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M20 21V19A4 4 0 0 0 16 15H8A4 4 0 0 0 4 19V21M12 11A4 4 0 1 0 12 3A4 4 0 0 0 12 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                              {member}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="equipe-actions">
                        <button className="edit-equipe" onClick={handleEditTeamClick}>
                          Editar Equipe
                        </button>
                        <button className="delete-equipe" onClick={handleDeleteTeamClick}>
                          Excluir Equipe
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="no-equipe">
                    <div className="empty-state">
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M17 21V19A4 4 0 0 0 13 15H5A4 4 0 0 0 1 19V21M9 11A4 4 0 1 0 9 3A4 4 0 0 0 9 11ZM23 21V19A4 4 0 0 0 16 15.13M16 3.13A4 4 0 0 1 16 11.87" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <h3>Nenhuma equipe criada</h3>
                      <p>Você ainda não criou nenhuma equipe. Clique no botão abaixo para criar sua primeira equipe!</p>
                      <button className="criar-primeira-equipe" onClick={() => setActiveTab('equipe')}>
                        Criar Minha Primeira Equipe
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'inscricoes' && (
              <div className="inscricoes-section">
                <h2>Minhas Inscrições</h2>
                {loadingInscricoes && (
                  <p>Carregando inscrições...</p>
                )}
                {!loadingInscricoes && inscricoesError && (
                  <p className="user-error">{inscricoesError}</p>
                )}
                {!loadingInscricoes && !inscricoesError && inscricoes.length === 0 && (
                  <div className="no-inscricoes">
                    <div className="empty-state">
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 11H15M9 15H15M17 21L12 16L7 21V5A2 2 0 0 1 9 3H15A2 2 0 0 1 17 5V21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <h3>Você ainda não se inscreveu.</h3>
                      <p>Escolha um dos eventos disponíveis e confirme sua participação.</p>
                    </div>
                  </div>
                )}
                {!loadingInscricoes && inscricoes.length > 0 && (
                  <div className="inscricoes-list">
                    {inscricoes.map((inscricao) => {
                      const statusLabel = inscricao.status || 'Pendente';
                      const statusClass = statusLabel.toLowerCase();
                      const dataEvento = inscricao.eventoData
                        ? new Date(inscricao.eventoData).toLocaleDateString('pt-BR')
                        : 'Data a definir';
                      return (
                        <div key={inscricao.id} className="inscricao-item">
                          <div className="inscricao-info">
                            <h3>{inscricao.eventoNome}</h3>
                            <p>Status: <span className={`status ${statusClass}`}>{statusLabel}</span></p>
                            <p>Equipe: {inscricao.equipeNome || 'Solo'}</p>
                            <p>Data: {dataEvento}</p>
                          </div>
                          <button
                            className="cancelar-inscricao"
                            onClick={() => handleCancelarInscricao(inscricao.id, inscricao.eventoId)}
                          >
                            Cancelar
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
