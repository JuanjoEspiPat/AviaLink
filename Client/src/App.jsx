import {Routes, Route, Navigate} from 'react-router-dom'
import { UserContext } from './context/UserContext'
import Main from './views/Main'
import Login from './views/Login'
import Registro from './views/Registro'
import PaginaNoValida from './views/PaginaNoValida'
import Perfil from './views/Perfil'

import './styles/Styles.css'
import ResponsiveAppBar from './components/HeaderUser'

import { useContext } from 'react'
import Logout from './components/Logout'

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
  const [token] = useContext(UserContext);

  return (
    <>
      <ResponsiveAppBar/>
      <Routes>
        <Route path="/" element={<Main/>} />
        <Route path="/login" element={!token ? <Login /> : <Navigate to="/" />}/>
        <Route path="/registro" element={!token ? <Registro /> : <Navigate to="/" />}/>
        <Route path="/perfil" element={token ? <Perfil /> : <Navigate to="/login" />}/>
        <Route path="/logout" element={token ? <Logout/> : <Navigate to="/login" />}/>
        <Route path="*" element={<PaginaNoValida/>} />
      </Routes>
    </>
  )
}

export default App
