import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import MenuIcon from '@mui/icons-material/Menu';
import Container from '@mui/material/Container';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import { NavLink, useLocation } from 'react-router-dom';
import '../styles/Header.css';
import { UserContext } from '../context/UserContext';
import { fetchData, getDataWithToken, getUser } from '../services/Api';
import Badge from '@mui/material/Badge';
import { styled } from '@mui/material/styles';

const StyledBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    right: 9,
    top: 10,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: '0 4px',
    backgroundColor: '#001524',
  },
}));

function ResponsiveAppBar() {
  const { token, tipoUsuario, userData, updateUserData } = React.useContext(UserContext);
  const [pages, setPages] = React.useState([]);
  const [pages2, setPages2] = React.useState([]);
  const [registroCompleto, setRegistroCompleto] = React.useState(false);
  const [imagenUsuario, setImagenUsuario] = React.useState(null);
  const [totalCarrito, setTotalCarrito] = React.useState(0);
  const location = useLocation();

  const verificarRegistroCompleto = React.useCallback(async () => {
    if (userData){
      if (tipoUsuario === 'Administrador' && userData.idUsuario) {
        try {
          const response = await fetchData(`/api/administrador/verificar_registro?id_usuario=${userData.idUsuario}`);
          setRegistroCompleto(response.mensaje !== "Aún no has completado tu registro");
        } catch (error) {
          console.error("Error al verificar el registro:", error);
        }
      }
    }
  }, [tipoUsuario, userData]);

  React.useEffect(() => {
    verificarRegistroCompleto();
  }, [verificarRegistroCompleto, location]);

  React.useEffect(() => {
    if (token && userData) {
      const fetchUserType = async () => {
        try {
          const userTypeResponse = await getUser(userData.idUsuario);
          setImagenUsuario(userTypeResponse.foto);
        } catch (error) {
          console.error("Error al obtener datos del usuario:", error);
          setImagenUsuario(null);
        }
      };

      fetchUserType();
    }

    const fetchCarrito = async () => {
      console.log("Obteniendo carrito de compras...");
      try {
        const response = await getDataWithToken('/api/tiquetes_usuario', token);
        // Filtrar los tiquetes que tiene estado "EnCarrito"
        const tiquetesCarrito = response.filter(tiquete => tiquete.estado === 'EnCarrito');
        setTotalCarrito(tiquetesCarrito.length);
      } catch (error) {
        console.error("Error al obtener el carrito de compras:", error);
      }
    }
    fetchCarrito();
  }, [token, userData]);

  React.useEffect(() => {
    updateUserData();
  }, []);

  React.useEffect(() => {
    const generatePages = () => {
      if (tipoUsuario === 'Administrador') {
        if (registroCompleto) {
          setPages([
            { title: 'Gestionar Vuelos', link: '/gestion_vuelos' },
            { title: 'Foro', link: '/foro_admin' },
          ]);
          setPages2([
            { title: 'Perfil', link: '/perfil', icon: 'icons/setting.svg' },
            { title: 'Cerrar Sesión', link: '/logout', icon: 'icons/logout.svg' },
          ]);
        } else {
          setPages([
            { title: 'Completar Registro', link: '/admin' },
          ]);
          setPages2([
            { title: 'Cerrar Sesión', link: '/logout', icon: 'icons/logout.svg' },
          ]);
        }
      } else if (tipoUsuario === 'Cliente') {
        setPages([
          { title: 'Noticias', link: '/noticias' },
          { title: 'Mis Reservas', link: '/reservas' },
          { title: 'Check-in', link: '/check-in' },
        ]);
        setPages2([
          { title: 'Perfil', link: '/perfil', icon: 'icons/setting.svg' },
          { title: 'Historial de compras', link: '/historial', icon: 'icons/history.svg' },
          { title: 'Métodos de Pago', link: '/metodos_pago', icon: 'icons/credit-card.svg' },
          { title: 'Cerrar Sesión', link: '/logout', icon: 'icons/logout.svg' },
        ]);
      } else if (tipoUsuario === 'Root') {
        setPages([
          { title: 'Listado de Administradores', link: '/listado_administradores' },
        ]);
        setPages2([
          { title: 'Cambio Contraseña', link: '/cambio_contraseña_root', icon: 'icons/setting_red.svg' },
          { title: 'Cambio Usuario', link: '/cambio_usuario_root', icon: 'icons/setting_red.svg' },
          { title: 'Cerrar Sesión', link: '/logout', icon: 'icons/logout_red.svg' },
        ]);
      } else {
        setPages([
          { title: 'Noticias', link: '/noticias' },
          { title: 'Vuelos', link: '/vuelos' },
          { title: 'Check-in', link: '/check-in' },
        ]);
        setPages2([
          { title: 'Registrarse', link: '/registro', icon: '' },
          { title: 'Iniciar sesión', link: '/login', icon: '' },
        ]);
      }
    };

    generatePages();
  }, [tipoUsuario, registroCompleto, userData, imagenUsuario]);

  const [anchorElNav, setAnchorElNav] = React.useState(null);
  const [anchorElUser, setAnchorElUser] = React.useState(null);
  
  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  return (
    <AppBar position="static" sx={{ backgroundColor: '#EF233C' }}>
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <NavLink to={
            tipoUsuario === 'Root' 
            ? '/listado_administradores'
            : tipoUsuario === 'Administrador' 
            ? '/admin' 
            : '/'
          }>
            <Typography
              variant="h6"
              noWrap
              sx={{
                mr: 2,
                display: { md: 'flex', xs: 'none' },
                fontFamily: 'monospace',
                fontWeight: 700,
                '&:hover': { backgroundColor: '#820606', transition: 'background-color 0.4s' },
                borderRadius: '5px',
                padding: '14px 20px',
                color: 'inherit',
                textDecoration: 'none',
              }}
            >
              <img src="icons/home.svg" style={{ height: '30px' }} alt="Casa" />
              <img src="icons/logo.png" style={{ marginLeft: '5px', height: '30px' }} alt="AviaLink" />
            </Typography>
          </NavLink>

          <Box sx={{ flexGrow: 1, display: { xs: 'flex', md: 'none' } }}>
            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleOpenNavMenu}
              color="inherit"
            >
              <MenuIcon />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorElNav}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
              }}
              keepMounted
              transformOrigin={{
                vertical: 'top',
                horizontal: 'left',
              }}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              sx={{ display: { xs: 'block', md: 'none' } }}
            >
              {pages.map((page) => (
                <NavLink to={page.link} className="roboto-bold" style={{ textDecoration: "none", color: "#001524" }} key={page.title}>
                  <MenuItem onClick={handleCloseNavMenu}
                    sx={{
                      '&:hover': { backgroundColor: '#8D99AE', transition: 'background-color 0.4s' },
                      height: '50px'
                    }}
                  >
                    <Typography sx={{ textAlign: 'center' }}>
                      <span className="roboto-bold title-header-2">
                        {page.title}
                      </span>
                    </Typography>
                  </MenuItem>
                </NavLink>
              ))}
            </Menu>
          </Box>

          <Typography
            variant="h5"
            noWrap
            sx={{
              mr: 2,
              display: { xs: 'flex', md: 'none' },
              flexGrow: 1,
              fontFamily: 'roboto',
              fontWeight: 700,
              letterSpacing: '.3rem',
              color: 'inherit',
              textDecoration: 'none',
            }}
          >
            <NavLink to={
              tipoUsuario === 'Root' 
              ? '/listado_administradores'
              : tipoUsuario === 'Administrador' 
              ? '/admin' 
              : '/'
            }>
              <img src="icons/home.svg" alt="Casa" />
              <img src="icons/logo.png" alt="AviaLink" />
            </NavLink>
          </Typography>

          <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' } }}>
            {pages.map((page) => (
              <NavLink to={page.link} className="roboto-bold" key={page.title}>
                <Button
                  onClick={handleCloseNavMenu}
                  sx={{ my: 2, display: 'flex', textDecoration: 'none', color: 'inherit', marginLeft: '10px', '&:hover': { backgroundColor: '#820606' }, height: '40px' }}
                >
                  <span className="roboto-bold title-header-2">
                    {page.title}
                  </span>
                </Button>
              </NavLink>
            ))}
          </Box>
          
          <Box sx={{ flexGrow: 0, display: { xs: 'none', md: 'flex' } }}>
            {tipoUsuario === null || tipoUsuario === 'Root' ? (
            pages2.map((page) => (
              <NavLink to={page.link} className="roboto-bold" key={page.title}>
                <Button
                  onClick={handleCloseNavMenu}
                  sx={{ my: 2, display: 'flex', textDecoration: 'none', color: 'inherit', marginLeft: '10px', '&:hover': { backgroundColor: '#820606' }, height: '40px' }}
                >
                  {page.icon && page.icon !== "" && (
                    <img src={page.icon} alt={page.title} style={{ marginRight: '8px' }} />
                  )}
                  <span className="roboto-bold title-header-2">
                    {page.title}
                  </span>
                </Button>
              </NavLink>
            ))
            ): null }
          </Box>
          
          <Box sx={{ flexGrow: 0, display: tipoUsuario === null || tipoUsuario === 'Root' ? { xs: 'flex', md: 'none' } : 'flex' }}>
            {token && tipoUsuario === 'Cliente' && (
            <Tooltip title="Carrito de compras">
              <StyledBadge badgeContent={totalCarrito}>
                <IconButton 
                  component={NavLink} 
                  to="/carrito"
                  sx={{ 
                    margin:'0',
                    padding: '10px 10px 10px 7px',
                    borderRadius: '10px',
                    color: 'white',
                    '&:hover': { 
                      backgroundColor: '#820606',
                    },

                  }}
                >
                  <img src="icons/shop.svg" alt="Carrito" style={{ width: '32px', height: '32px' }} />
                </IconButton>
              </StyledBadge>
            </Tooltip>
            )}
            {/* Mantener el menú de usuario existente */}
            <Tooltip title="Abrir Ajustes">
              <IconButton 
                onClick={handleOpenUserMenu}
                sx={{ 
                  margin:'0',
                  padding: '6px 9px 8px 4px',
                  borderRadius: '10px',
                  color: 'white',
                  '&:hover': { 
                    backgroundColor: '#820606',
                  },
                }}
              >
                <Avatar alt="user" src="icons/user_white.svg" />
              </IconButton>
            </Tooltip>
            <Menu
              sx={{ mt: '45px' }}
              id="menu-appbar"
              anchorEl={anchorElUser}
              anchorOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              keepMounted
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}
            >
              {tipoUsuario && (
                <div style={{ padding: '16px', textAlign: 'center', display:'flex', justifyContent:'center', flexDirection:'column', alignItems:'center' }}>
                  <Avatar alt={userData.nombreUsuario} src={imagenUsuario} sx={{ width: 80, height: 80, marginBottom: '8px' }} />
                  <Typography variant="body1" sx={{fontSize:'20px'}}>¡Hola, {userData.nombreUsuario}!</Typography>
                </div>
              )}
              {pages2.map((page) => (
                <NavLink to={page.link} style={{ textDecoration: "none", color: "#001524" }} key={page.title}>
                  <MenuItem onClick={handleCloseUserMenu}
                    sx={{
                      '&:hover': { backgroundColor: '#8D99AE', transition: 'background-color 0.4s' },
                      height: '50px'
                    }}
                  >
                    <Typography sx={{ textAlign: 'center', display:'flex', justifyContent:'center', alignItems:'center'}}>
                      {page.icon && page.icon !== "" && (
                        <img src={page.icon} alt={page.title} style={{ marginRight: '8px', height: '25px' }} />
                      )}
                      <span className="roboto-bold title-header-2">
                        {page.title}
                      </span>
                    </Typography>
                  </MenuItem>
                </NavLink>
              ))}
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default ResponsiveAppBar;