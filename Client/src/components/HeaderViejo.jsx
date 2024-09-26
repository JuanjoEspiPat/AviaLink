import { NavLink } from 'react-router-dom';
import '../styles/Header.css';
import '../styles/Styles.css';
import { useContext } from 'react';
import { UserContext } from '../context/UserContext';

const Header = () => {
    const [ token, setToken ] = useContext(UserContext);

    const handleLogout = () => {
        setToken(null);
    }
    
    return(
        <>
        <header>
            <nav>
                <ul className='roboto-bold enlaces1'>
                    <li className={"header-link"}>
                        <NavLink to={'/'}>
                            <img src="icons/home.svg" alt="Casa"/>
                            <img src="icons/logo.png" alt="AviaLink"/>
                        </NavLink>
                    </li>
                    <li className='header-link'><NavLink to={'/noticias'}>Noticias</NavLink></li>
                    <li className='header-link'><NavLink to={'/vuelos'}>Vuelos</NavLink></li>
                    <li className='header-link'><NavLink to={'/check-in'}>Check-in</NavLink></li>
                </ul>
                <ul className='roboto-bold enlaces2'>
                    <li className='header-link'><NavLink to={'/registro'}>Registrarse</NavLink></li>
                    <li className='header-link'><NavLink to={'/login'}>Iniciar sesión</NavLink></li>
                    {
                        token && <li className='header-link'><NavLink to={'/perfil'}>Perfil</NavLink></li>
                    }
                    {
                        token && <li className='header-link'><NavLink to={'/'} onClick={handleLogout}>Cerrar sesión</NavLink></li>
                    }
                </ul>
            </nav>
        </header>
        </>
    );
}

export default Header;