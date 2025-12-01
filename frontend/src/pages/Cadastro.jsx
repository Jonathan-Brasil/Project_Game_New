import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../style/cadastro.css';
import '../global.css'
import logo from '../assets/Logo.png'

export default function Cadastro() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    senha: '',
    confirmarSenha: '',
    tipoUsuario: ''
  });

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    setFormData((prev) => ({...prev,[name]: type === 'radio' ? value : value}));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { nome, email, senha, confirmarSenha, tipoUsuario } = formData;

    if (senha !== confirmarSenha) {
      alert('As senhas não coincidem!');
      return;
    }

    if (!tipoUsuario) {
      alert('Por favor, selecione o tipo de usuário!');
      return;
    }

    try {
      const response = await fetch('http://localhost:3333/api/users/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: nome,
          email,
          password: senha,
          userType: tipoUsuario,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || 'Erro ao realizar cadastro.');
        return;
      }

      // Persistir informações mínimas no localStorage para o frontend
      const registeredType = data.user?.userType || tipoUsuario;
      localStorage.setItem('userType', registeredType);
      localStorage.setItem('userEmail', email);
      localStorage.setItem('userName', nome);

      alert('Cadastro realizado com sucesso!');

      setTimeout(() => {
        if (tipoUsuario === 'organizador') {
          navigate('/organizador');
        } else if (tipoUsuario === 'jogador') {
          navigate('/jogador');
        }
      }, 500);
    } catch (error) {
      console.error('Erro ao cadastrar usuário:', error);
      alert('Erro ao se conectar ao servidor. Tente novamente mais tarde.');
    }
  };

  return (
    <main className="container">
      <div className="cadastro-section">
        <section className="controller-icon" style={{ animation: 'float 3s ease-in-out infinite' }}>
          <img style={{ width: '200px' }} src={logo} alt="Logo" />
        </section>

        <h1 className="cadastro-title">Realizar Cadastro</h1>

        <form className="cadastro-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <input type="text" name="nome" placeholder="Nome" required value={formData.nome} onChange={handleChange}/>
          </div>

          <div className="input-group">
            <input type="email" name="email" placeholder="Email" required value={formData.email} onChange={handleChange}/>
          </div>

          <div className="input-group">
            <input type="password" name="senha" placeholder="Senha" required value={formData.senha} onChange={handleChange}/>
          </div>

          <div className="input-group">
            <input type="password" name="confirmarSenha" placeholder="Confirmar Senha" required value={formData.confirmarSenha} onChange={handleChange} />
          </div>

          <div className="radio-group">
            <div className="radio-option">
              <input type="radio" id="organizador" name="tipoUsuario" value="organizador" checked={formData.tipoUsuario === 'organizador'} onChange={handleChange} required
              />
              <label htmlFor="organizador">Organizador</label>
            </div>
            <div className="radio-option">
              <input type="radio" id="jogador" name="tipoUsuario" value="jogador" checked={formData.tipoUsuario === 'jogador'} onChange={handleChange} required
              />
              <label htmlFor="jogador">Jogador</label>
            </div>
          </div>

          <button type="submit" className="cadastro-button">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <polygon points="5,3 19,12 5,21" fill="white" />
            </svg>
          </button>
        </form>

        <div className="cadastro-footer">
          <span className="footer-text">Possui conta?</span>
          <a href="/login" className="login-link">Entrar</a>
        </div>
      </div>
    </main>
  );
}
