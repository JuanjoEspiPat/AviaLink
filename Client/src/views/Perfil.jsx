import { Link } from "react-router-dom";

const Perfil = () => {
    return (
        <div>
            <h1>Perfil</h1>
            <Link to={'/cambio_contraseña'} className='roboto-bold btn-cancel btn-password button-submit'>Cambiar Contraseña</Link>
        </div>
    );
}

export default Perfil;