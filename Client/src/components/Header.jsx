import '../styles/Header.css';
import '../styles/Styles.css';

let vacio = '';
const Header = () => {
    const abrir_cerrar_menu = () =>{
        let menu_desplegable = document.getElementById('menu');
        let boton_cerrar = document.getElementById('x');
        menu_desplegable.classList.toggle('abrir_menu');
        boton_cerrar.classList.toggle('colocar_x');
    };
    return(
        <>
        <div>
            <header>
                <div className="barras">
                    <button onClick= {abrir_cerrar_menu} className='boton_menu' id='x'></button>
                </div>
                <nav>
                    <ul className='roboto-bold'>
                        <li>
                            <a href="">
                                <img src="../assets/home.svg" alt="Casa"/>
                                <img src="../assets/logo.png" alt="Avialink"/>
                            </a>
                        </li>
                        <li><a href="">Noticias</a></li>
                        <li><a href="">Vuelos</a></li>
                        <li><a href="">Check-in</a></li>
                    </ul>
                </nav>
                <nav id='menu' className="desplegable">
                    <ul>
                        <li><a href={vacio}>Registrarse</a></li>
                        <li><a href={vacio}>Iniciar sesión</a></li>
                        <li><a href={vacio}>Proyectos</a></li>
                        <li><a href={vacio}>Contactanos</a></li>
                    </ul>  
                </nav>
            </header>
        </div>
        </>
    );
}

export default Header;