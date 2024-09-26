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
import AdbIcon from '@mui/icons-material/Adb';
import '../styles/Header.css';
import { NavLink } from 'react-router-dom';

const pages = [
  { title: 'Noticias', link: '/noticias' },
  { title: 'Vuelos', link: '/vuelos' },
  { title: 'Check-in', link: '/check-in' }
];

const pages2 = [
  { title: 'Registrarse', link: '/registro' },
  { title: 'Iniciar sesión', link: '/login' }
]

function ResponsiveAppBar() {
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
    <AppBar position="static" sx={{backgroundColor: '#EF233C'}}>
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <NavLink to={'/'}>
            <Typography
              variant="h6"
              noWrap
              sx={{
                mr: 2,
                display: { md: 'flex', xs: 'none' },
                fontFamily: 'monospace',
                fontWeight: 700,
                '&:hover': { backgroundColor: '#820606', transition: 'background-color 0.4s'  },
                borderRadius: '5px',
                padding: '14px 20px',
                color: 'inherit',
                textDecoration: 'none',
              }}
            >
                <img src="icons/home.svg" style={{height:'30px'}} alt="Casa"/>
                <img src="icons/logo.png" style={{marginLeft:'5px', height:'30px'}} alt="AviaLink"/>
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
              sx={{ display: { xs: 'block', md: 'none' },}}
            >
              {pages.map((page) => (
                <NavLink to={page.link} className={"roboto-bold"} style={{ textDecoration:"none", color:"#001524"}}>
                  <MenuItem key={page.title} onClick={handleCloseNavMenu}
                    sx={{
                      '&:hover': { backgroundColor: '#8D99AE', transition: 'background-color 0.4s', }
                    }}
                  >
                    <Typography sx={{ textAlign: 'center'}}>
                      <p className={"roboto-bold"} >{page.title}</p>
                    </Typography>
                  </MenuItem>
                </NavLink>
              ))}
            </Menu>
          </Box>
          <NavLink to={'/'}>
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
              
                <img src="icons/home.svg" alt="Casa"/>
                <img src="icons/logo.png" alt="AviaLink"/>
              
            </Typography>
          </NavLink>
          <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' } }}>
            {pages.map((page) => (
              <NavLink to={page.link} className={"roboto-bold"}>
                <Button
                  key={page.title}
                  onClick={handleCloseNavMenu}
                  sx={{ my: 2, color: 'white', display: 'block', textDecoration: 'none', color: 'inherit',marginLeft:'10px', '&:hover': { backgroundColor: '#820606' } }}
                >
                  <p className={"roboto-bold"} >{page.title}</p>
                </Button>
              </NavLink>
            ))}
          </Box>
          <Box sx={{ flexGrow: 0, display: { xs: 'none', md: 'flex' }}}>
            {pages2.map((page) => (
              <NavLink to={page.link} className={"roboto-bold"}>
                <Button
                  key={page.title}
                  onClick={handleCloseNavMenu}
                  sx={{ my: 2, color: 'white', display: 'flex', textDecoration: 'none', color: 'inherit', marginLeft:'10px', '&:hover': { backgroundColor: '#820606'}, height: '50px' }}
                >
                  <p className={"roboto-bold title-header"} >{page.title}</p>
                </Button>
              </NavLink>
            ))}
          </Box>
          <Box sx={{ flexGrow: 0, display: { xs: 'flex', md: 'none' }}}>
            <Tooltip title="Open settings">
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
              {pages2.map((page) => (
                <NavLink to={page.link} style={{ textDecoration:"none", color:"#001524"}}>
                  <MenuItem key={page.title} onClick={handleCloseUserMenu}
                    sx={{
                      '&:hover': { backgroundColor: '#8D99AE', transition: 'background-color 0.4s', }
                    }}
                  >
                    <Typography sx={{ textAlign: 'center'}}>
                      <p className={"roboto-bold title-header"} >{page.title}</p>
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