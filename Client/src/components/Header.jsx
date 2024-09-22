import '../styles/Header.css';
import '../styles/Styles.css';

const Header = () => {
    return(
        <>
        <header>
            <nav>
                <ul className='roboto-bold enlaces1'>
                    <li>
                        <a href="">
                            <img src="icons/home.svg" alt="Casa"/>
                            <img src="icons/logo.png" alt="Avialink"/>
                        </a>
                    </li>
                    <li><a href="">Noticias</a></li>
                    <li><a href="">Vuelos</a></li>
                    <li><a href="">Check-in</a></li>
                </ul>
                <ul className='roboto-bold enlaces2'>
                    <li><a href="">Registrarse</a></li>
                    <li><a href="">Iniciar sesión</a></li>
                </ul>
            </nav>
        </header>
        </>
    );
}

export default Header;