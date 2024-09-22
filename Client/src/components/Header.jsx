import { NavLink } from 'react-router-dom';
import '../styles/Header.css';
import '../styles/Styles.css';

const Header = () => {
    return(
        <>
        <header>
            <nav>
                <ul className='roboto-bold enlaces1'>
                    <li>
                        <NavLink to={'/'}>
                            <img src="icons/home.svg" alt="Casa"/>
                            <img src="icons/logo.png" alt="AviaLink"/>
                        </NavLink>
                    </li>
                    <li><NavLink to={'/noticias'}>Noticias</NavLink></li>
                    <li><NavLink to={'/vuelos'}>Vuelos</NavLink></li>
                    <li><NavLink to={'/check-in'}>Check-in</NavLink></li>
                </ul>
                <ul className='roboto-bold enlaces2'>
                    <li><NavLink to={'/registro'}>Registrarse</NavLink></li>
                    <li><NavLink to={'/login'}>Iniciar sesión</NavLink></li>
                </ul>
            </nav>
        </header>
        </>
    );
}

export default Header;