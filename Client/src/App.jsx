import { useContext, useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom';
import { LinearProgress } from '@mui/material'
import { UserContext } from './context/UserContext'
import { fetchData } from './services/Api';

import './styles/Styles.css'

import ResponsiveAppBar from './components/HeaderUser'
import Main from './views/Main'
import Login from './views/Login'
import Registro from './views/Registro'
import PaginaNoValida from './views/PaginaNoValida'
import Perfil from './views/Perfil'
import RecuperarContrasena from './views/RecuperarContraseña'
import CambioPassword from './views/CambioPassword';
import CambioPasswordRoot from './views/CambioPasswordRoot';
import CambioUsuarioRoot from './views/CambioUsuarioRoot';
import Logout from './components/Logout'
import ListadoAdmin from './views/ListadoAdmin';
import CrearVuelos from './views/CrearVuelos';
import SeleccionarVuelo from './views/SeleccionarVuelos';
import GestionarVuelos  from './views/GestionarVuelos';
import EditarVuelos from './views/EditarVuelos';
import ReintegracionVuelo from './views/ReintegracionVuelo';
import CrearAdmin from './views/CrearAdmin';
import MainAdmin from './views/MainAdmin';
import CancelarVuelo from './views/CancelarVuelos';
import MetodosPago from './views/MetodosPago';
import AgregarTarjeta from './views/AgregarTarjeta';
import EditarTarjeta from './views/EditarTarjeta';
import ReservarVuelo from './views/ReservarVuelo';
import MisReservas from './views/MisReservas';
import EditarReservas from './views/EditarReservas';
import ForoUsuario from './views/ForoUsuario';
import ForoAdmin from './views/ForoAdmin';
import CrearForo from './views/CrearForo';
import CrearForoAdmin from './views/CrearForoAdmin';


import AgregarMaletas from './views/AgregarMaletas';
import CambioSilla from './views/CambioSilla';
import CarritoCompras from './views/CarritoCompras';
import Historial from './views/Historial';
import Noticias from './views/Noticias';
import CheckIn from './views/CheckIn';
import CheckInRapido from './views/CheckInRapido';

function App() {
  const { token, tipoUsuario, userData} = useContext(UserContext);
  const [loading, setLoading] = useState(true);
  const [registroCompleto, setRegistroCompleto] = useState(true);

  useEffect(() => {
    if (tipoUsuario === 'Administrador') {
      const verificarRegistroCompleto = async () => {
          const response = await fetchData(`/api/administrador/verificar_registro?id_usuario=${userData.idUsuario}`);
          if (response.mensaje === "Aún no has completado tu registro") {
              setRegistroCompleto(false);
          } else {
              setRegistroCompleto(true); 
          }
      };

      verificarRegistroCompleto();
    }
  }, [userData]);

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

  /* Routes 
  

  Dirección: Dirección de la cual se va acceder al componente
  Element: Componente que se va a renderizar
  Redirigir: Redirige a la dirección especificada si no se cumple la condición
  
  RUTAS QUE NO REQUIEREN TOKEN
  <Route path="DIRECCIÓN" element={!token ? ELEMENT : <Navigate to="REDIRIGIR" />}/>

  RUTAS QUE REQUIEREN TOKEN
  <Route path="DIRECCIÓN" element={token ? ELEMENT : <Navigate to="REDIRIGIR" />}/>

  RUTAS QUE REQUIEREN TOKEN Y NO SON PARA USUARIOS ROOT
  <Route path="DIRECCIÓN" element={token && tipoUsuario !== 'Root' ? ELEMENT : <Navigate to="REDIRIGIR" />}/>
  
  */

  return (
    <>
      <ResponsiveAppBar/>
      <Routes>
        <Route path="/" element={tipoUsuario !== 'Root' && tipoUsuario !== 'Administrador'? <Main/> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path="/login" element={!token ? <Login /> : <Navigate to="/" />}/>
        <Route path="/registro" element={!token ? <Registro /> : <Navigate to="/" />}/>
        <Route path="/perfil" element={token && tipoUsuario !== 'Root' && registroCompleto ? <Perfil /> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : '/'
            } />}/>
        <Route path="/logout" element={token ? <Logout/> : <Navigate to="/login" />}/>
        <Route path="/recuperar_contraseña" element={!token ? <RecuperarContrasena/> : <Navigate to="/" />}/>
        <Route path="/cambio_contraseña" element={token && tipoUsuario !== 'Root' && registroCompleto ? <CambioPassword/> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : '/'
            } />}/>
        <Route path="/cambio_contraseña_root" element={token && tipoUsuario !== 'Cliente' && tipoUsuario !== 'Administrador' ? <CambioPasswordRoot/> : <Navigate to="/" />}/>
        <Route path="/cambio_usuario_root" element={token && tipoUsuario !== 'Cliente' && tipoUsuario !== 'Administrador' ? <CambioUsuarioRoot/> : <Navigate to="/" />}/>
        <Route path="/listado_administradores" element={token && tipoUsuario !== 'Cliente' && tipoUsuario !== 'Administrador' ? <ListadoAdmin/> : <Navigate to="/" />}/>
        <Route path="/crear_administrador" element={token && tipoUsuario !== 'Cliente' && tipoUsuario !== 'Administrador' ? <CrearAdmin/> : <Navigate to="/" />}/>
        <Route path="/admin" element={token && tipoUsuario !== 'Cliente' && tipoUsuario !== 'Root' ? <MainAdmin/> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : '/'
            } />}/>
        <Route path="*" element={<PaginaNoValida/>} />
        <Route path="/crear_vuelos" element={token && tipoUsuario === 'Administrador' && registroCompleto? <CrearVuelos /> : <Navigate to="/gestion_vuelos" />} />
        <Route path="/gestion_vuelos" element={token && tipoUsuario === 'Administrador' && registroCompleto? <GestionarVuelos /> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : registroCompleto === false
              ? '/admin'
              : '/'
            } />}/>
        <Route path="/editar_vuelos" element={token && tipoUsuario === 'Administrador' && registroCompleto? <EditarVuelos /> : <Navigate to="/gestion_vuelos" />} />
        <Route path='/cancelar_vuelo' element={token && tipoUsuario === 'Administrador' && registroCompleto? <CancelarVuelo /> : <Navigate to="/" />}/>
        <Route path="/seleccionar_vuelo" element={tipoUsuario !== 'Root' && tipoUsuario !== 'Administrador' ? <SeleccionarVuelo /> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path='/metodos_pago' element={token && tipoUsuario === 'Cliente' ? <MetodosPago /> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path='/agregar_tarjeta' element={token && tipoUsuario === 'Cliente' ? <AgregarTarjeta /> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path='/editar_tarjeta' element={token && tipoUsuario === 'Cliente' ? <EditarTarjeta /> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path='/reintegracion_vuelo' element={!token ? <Navigate to="/" /> : <ReintegracionVuelo />}/>
        <Route path="/reservar_vuelo" element={token && tipoUsuario === 'Cliente'  ? <ReservarVuelo /> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path="/reservas" element={token && tipoUsuario === 'Cliente'  ? <MisReservas/> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path="/editar_reservas" element={token && tipoUsuario === 'Cliente'  ? <EditarReservas/> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path='/agregar_maletas' element={token && tipoUsuario === 'Cliente'  ? <AgregarMaletas /> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path='/cambio_silla' element={tipoUsuario !== 'Root' && tipoUsuario !== 'Administrador' ? <CambioSilla />: <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path='/carrito' element={token && tipoUsuario === 'Cliente'  ? <CarritoCompras/> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path="/completar_informacion" element={token && tipoUsuario === 'Cliente'  ? <ReservarVuelo /> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path="/historial" element={token && tipoUsuario === 'Cliente'  ? <Historial /> : <Navigate to={
            tipoUsuario === 'Root' 
            ? '/listado_administradores'
            : tipoUsuario === 'Administrador' 
            ? '/admin' 
            : '/'
          } />}/>
        <Route path="/noticias" element={tipoUsuario !== 'Root' && tipoUsuario !== 'Administrador' ? <Noticias /> : <Navigate to={
            tipoUsuario === 'Root' 
            ? '/listado_administradores'
            : tipoUsuario === 'Administrador' 
            ? '/admin' 
            : '/'
          } />}/>
        <Route path="/check-in" element={tipoUsuario !== 'Root' && tipoUsuario !== 'Administrador' ? <CheckIn/>: <Navigate to={
            tipoUsuario === 'Root' 
            ? '/listado_administradores'
            : tipoUsuario === 'Administrador' 
            ? '/admin' 
            : '/'
          } />}/>
        <Route path="/check-in-rapido" element={tipoUsuario !== 'Root' && tipoUsuario !== 'Administrador' ? <CheckInRapido/>: <Navigate to={
            tipoUsuario === 'Root' 
            ? '/listado_administradores'
            : tipoUsuario === 'Administrador' 
            ? '/admin' 
            : '/'
          } />}/>
        <Route path='/foro_usuario' element={token && tipoUsuario === 'Cliente'  ? <ForoUsuario/> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>
        <Route path="/foro_admin" element={token && tipoUsuario === 'Administrador' && registroCompleto? <ForoAdmin /> : <Navigate to="/gestion_vuelos" />} />
        <Route path='/crear_foro' element={token && tipoUsuario === 'Cliente'  ? <CrearForo/> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            } />}/>    

          <Route path='/crear_foro_admin' element={token && tipoUsuario === 'Administrador'  ? <CrearForoAdmin/> : <Navigate to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Cliente' 
              ? '/foro_usuario' 
              : '/'
            } />}/>    
      </Routes>
    </>
  )
}
export default App