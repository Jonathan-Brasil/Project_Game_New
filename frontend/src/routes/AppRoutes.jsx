import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from '../pages/Login.jsx'
import Cadastro from '../pages/Cadastro.jsx'
import Organizador from '../pages/Organizador.jsx'
import Jogador from '../pages/Jogador.jsx'

const AppRoutes = () => {
    return(
        <>
        <Router>
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/cadastro" element={<Cadastro />} />
              <Route path="/organizador" element={<Organizador />} />
              <Route path="/jogador" element={<Jogador />} />
            </Routes>
        </Router>
        </>
    )
}

export default AppRoutes