import { Routes, Route, Navigate } from 'react-router-dom';
import { UserContext } from './context/UserContext'
import Main from './views/Main'
import Login from './views/Login'
import Registro from './views/Registro'
import PaginaNoValida from './views/PaginaNoValida'
import Perfil from './views/Perfil'
import RecuperarContrasena from './views/RecuperarContraseña'

import './styles/Styles.css'
import ResponsiveAppBar from './components/HeaderUser'

import { useContext, useEffect, useState } from 'react'
import Logout from './components/Logout'
import { LinearProgress } from '@mui/material'
import CambioPassword from './views/CambioPassword';

function App() {
  const { token, tipoUsuario } = useContext(UserContext);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchToken = async () => {
      setTimeout(() => {
        setLoading(false);
      }, 50);
    };

    fetchToken();
  }, []);

  if (loading) {
    return <LinearProgress />
  }

  return (
    <>
      <ResponsiveAppBar/>
      <Routes>
        <Route path="/" element={<Main/>} />
        <Route path="/login" element={!token ? <Login /> : <Navigate to="/" />}/>
        <Route path="/registro" element={!token ? <Registro /> : <Navigate to="/" />}/>
        <Route path="/perfil" element={token ? <Perfil /> : <Navigate to="/login" />}/>
        <Route path="/logout" element={token ? <Logout/> : <Navigate to="/login" />}/>
        <Route path="/recuperar_contraseña" element={!token ? <RecuperarContrasena/> : <Navigate to="/" />}/>
        <Route path="/cambio_contraseña" element={token && tipoUsuario !== 'Root' ? <CambioPassword/> : <Navigate to="/" />}/>
        <Route path="*" element={<PaginaNoValida/>} />
      </Routes>
    </>
  )
}

export default App