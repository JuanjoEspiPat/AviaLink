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

/*
CREAR RUTAS

RUTA: ruta desde la que se accede
ELEMENTO_RENDERIZAR: componente que se renderiza
REDIRIGIR: redirige a otra ruta si no se cumple la condición

NO TIENE TOKEN, PUEDE ENTRAR
<Route path="RUTA" element={!token ? ELEMENTO_RENDERIZAR : <Navigate to="REDIRIGIR" />}/>

TIENE TOKEN, PUEDE ENTRAR
<Route path="RUTA" element={token ? ELEMENTO_RENDERIZAR : <Navigate to="REDIRIGIR" />}/>
*/

function App() {
  const [token] = useContext(UserContext) || [null];
  const {tipoUsuario} = useContext(UserContext) || [null];
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchToken = async () => {
      setTimeout(() => {
        setLoading(false);
      },50);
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
        {console.log(tipoUsuario)}
        <Route path="/" element={<Main/>} />
        <Route path="/login" element={token === null ? <Login /> : <Navigate to="/" />}/>
        <Route path="/registro" element={!token ? <Registro /> : <Navigate to="/" />}/>
        <Route path="/perfil" element={token ? <Perfil /> : <Navigate to="/login" />}/>
        <Route path="/logout" element={token ? <Logout/> : <Navigate to="/login" />}/>
        <Route path="/recuperar_contraseña" element={!token ? <RecuperarContrasena/> : <Navigate to="/" />}/>
        <Route path="/cambio_contraseña" element={token ? <CambioPassword/> : <Navigate to="/login" />}/>
        <Route path="*" element={<PaginaNoValida/>} />
      </Routes>
    </>
  )
}

export default App
