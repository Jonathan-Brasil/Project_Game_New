import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../style/login.css';
import '../global.css'
import logo from '../assets/Logo.png'

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    tipoUsuario: '',
    manterLogin: false
  });
  const [modalMessage, setModalMessage] = useState('');
  const [showModal, setShowModal] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'radio' ? value : value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { email, password, tipoUsuario, manterLogin } = formData;

    if (!tipoUsuario) {
      alert('Por favor, selecione o tipo de usuário!');
      return;
    }

    try {
      const response = await fetch('http://localhost:3333/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, userType: tipoUsuario }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setModalMessage(data.message || 'Falha no login. Verifique suas credenciais.');
        setShowModal(true);
        return;
      }

      if (data.token) {
        // Se o usuário pediu para manter o login, armazenamos o token
        if (manterLogin) {
          localStorage.setItem('token', data.token);
        } else {
          sessionStorage.setItem('token', data.token);
        }
      }

      // Guardar algumas informações do usuário e tipo
      if (data.user) {
        localStorage.setItem('userEmail', data.user.email);
        localStorage.setItem('userName', data.user.name);
        if (data.user.userType) {
          localStorage.setItem('userType', data.user.userType);
        }
      }

      const button = document.querySelector('.login-button');
      if (button) {
        button.style.transform = 'translateY(-1px)';
        button.style.boxShadow = '0 0 30px rgba(139, 92, 246, 0.8)';
      }

      setTimeout(() => {
        if (tipoUsuario === 'organizador') {
          navigate('/organizador');
        } else if (tipoUsuario === 'jogador') {
          navigate('/jogador');
        }
      }, 500);
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      setModalMessage('Erro ao se conectar ao servidor. Tente novamente mais tarde.');
      setShowModal(true);
    }
  };

//Fim

  return (
    <main className="container">
      <div className="login-section">
        <div className="controller-icon" style={{ animation: 'float 3s ease-in-out infinite' }}>
          <img style={{ width: '200px' }} src={logo} alt="Logo" />
        </div>

        <h1 className="login-title">Fazer Login</h1>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <input type="email" name="email" placeholder="Email" required value={formData.email} onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <input type="password" name="password" placeholder="Senha" required value={formData.password} onChange={handleChange}
            />
          </div>

          <div className="radio-group">
            <div className="radio-option">
              <input type="radio" id="organizador-login" name="tipoUsuario" value="organizador" checked={formData.tipoUsuario === 'organizador'} onChange={handleChange} required
              />
              <label htmlFor="organizador-login">Organizador</label>
            </div>
            <div className="radio-option">
              <input type="radio" id="jogador-login" name="tipoUsuario" value="jogador" checked={formData.tipoUsuario === 'jogador'} onChange={handleChange} required
              />
              <label htmlFor="jogador-login">Jogador</label>
            </div>
          </div>

          <div className="checkbox-group">
            <input type="checkbox" id="keep-login" name="manterLogin" checked={formData.manterLogin} onChange={handleChange}
            />
            <label htmlFor="keep-login">Manter Login</label>
          </div>

          <button type="submit" className="login-button">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <polygon points="5,3 19,12 5,21" fill="white" />
            </svg>
          </button>
        </form>

        <div className="login-footer">
          <span className="footer-text">Não possui conta?</span>
          <a href="/cadastro" className="signup-link">Cadastrar-se</a>
        </div>
      </div>

      {showModal && (
        <div className="alert-modal">
          <div className="alert-modal__content">
            <h3>Acesso não permitido</h3>
            <p>{modalMessage}</p>
            <button className="alert-modal__close" onClick={() => setShowModal(false)}>
              Entendi
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
