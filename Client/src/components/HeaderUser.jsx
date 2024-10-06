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
import { NavLink } from 'react-router-dom';
import '../styles/Header.css';
import { UserContext } from '../context/UserContext';
import { fetchUser, getUser } from '../services/Api';

function ResponsiveAppBar() {
  const {token} = React.useContext(UserContext);
  const [idUsuario, setIdUsuario] = React.useState(null);
  const [tipoUsuario, setTipoUsuario] = React.useState(null);
  const [imagenUsuario, setImagenUsuario] = React.useState(null);
  const [nombreUsuario, setNombreUsuario] = React.useState(null);
  const [pages, setPages] = React.useState([]);
  const [pages2, setPages2] = React.useState([]);

  React.useEffect(() => {
    const fetchData = async () => {
      if (token) {
        const userResponse = await fetchUser(token);
        if (!userResponse) {
          setTipoUsuario(null);
          setIdUsuario(null);
        } else {
          setIdUsuario(userResponse.idUsuario);
          setNombreUsuario(userResponse.nombreUsuario);
          setTipoUsuario(userResponse.tipoUsuario);
        }
      } else {
        setTipoUsuario(null);
        setIdUsuario(null);
      }
    };

    fetchData();
  }, [token]);

  React.useEffect(() => {
    const fetchUserType = async () => {
      if (idUsuario) {
        const userTypeResponse = await getUser(idUsuario);
        setImagenUsuario(userTypeResponse.foto);
      } else {
        setImagenUsuario(null);
      }
    };

    fetchUserType();
  }, [idUsuario]);

  React.useEffect(() => {
    const generatePages = () => {
      if (tipoUsuario === 'Admin') {
        setPages([
          { title: 'Gestionar Vuelos', link: '/gestion-vuelos' },
          { title: 'Foro', link: '/foro-adm' },
        ]);
        setPages2([
          { title: 'Perfil', link: '/perfil', icon: 'icons/setting.svg' },
          { title: 'Cerrar Sesión', link: '/logout', icon: 'icons/logout.svg' },
        ]);
      } else if (tipoUsuario === 'Cliente') {
        setPages([
          { title: 'Noticias', link: '/noticias' },
          { title: 'Mis Reservas', link: '/reservas' },
          { title: 'Check-in', link: '/check-in' },
        ]);
        setPages2([
          { title: 'Perfil', link: '/perfil', icon: 'icons/setting.svg' },
          { title: 'Historial de compras', link: '/historial', icon: 'icons/history.svg' },
          { title: 'Mis maletas', link: '/maletas', icon: 'icons/suitcase.svg' },
          { title: 'Métodos de Pago', link: '/pagos', icon: 'icons/credit-card.svg' },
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
  }, [tipoUsuario]);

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
            ? '/admin-dashboard' 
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
              ? '/admin-dashboard' 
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
            <Tooltip title="Abrir Ajustes">
              <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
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
                  <Avatar alt={nombreUsuario} src={imagenUsuario} sx={{ width: 80, height: 80, marginBottom: '8px' }} />
                  <Typography variant="body1" sx={{fontSize:'20px'}}>¡Hola, {nombreUsuario}!</Typography>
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