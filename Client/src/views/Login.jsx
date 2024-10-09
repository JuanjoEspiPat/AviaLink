import { login } from "../services/Api";
import { Link, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import '../styles/Login.css';
import { UserContext } from "../context/UserContext";

const Login = () => {
    const navigate = useNavigate();
    const [nombreUsuario, setNombreUsuario] = useState("");
    const [contraseña, setContraseña] = useState("");
    const [mensajeError, setMensajeError] = useState("");
    const [success, setSuccess] = useState("");
    const {setToken } = useContext(UserContext);

    const submitLogin = async () => {
        const data = {
            "nombreUsuario": nombreUsuario,
            "contrasena": contraseña
        };
        try {
            const response = await login(data);
            console.log(response);
            setToken(response.data.access_token);
            setMensajeError('');
            navigate('/');
        } catch (error) {
            setSuccess(false);
            if (error.response) {
                const status = error.response.status;
                if (status === 400) {
                    setMensajeError('Usuario o contraseña incorrectos');
                } else{
                    setMensajeError('Ocurrió un error inesperado. Por favor, intenta de nuevo.')
                }
            } else if (error.request) {
                setMensajeError('No se recibió respuesta del servidor. Verifica tu conexión.');
            } else {
                setMensajeError('Ocurrió un error inesperado. Por favor, intenta de nuevo.');
            }
        }

    };

    const handleSubmit = (e) => {
        e.preventDefault();
        submitLogin();
    }

    return (
        <section className='section-login'>
            <form className='container-login' onSubmit={handleSubmit}>
                <h1 className='title'>INICIAR SESIÓN</h1>
                <div className="field-container-login">
                    <label className="label-login">USUARIO</label>
                    <div className="control-login">
                        <input 
                            type="text" 
                            placeholder="Nombre de usuario"
                            onChange={(e) => setNombreUsuario(e.target.value)}
                            value={nombreUsuario}
                            className="input-login"
                            required
                        />
                        <img src="icons/user.svg" alt="nombre de usuario" />
                    </div>
                </div>
                <div className="field-container-login">
                    <label className="label-login">CONTRASEÑA</label>
                    <div className="control-login">
                        <input 
                            type="password" 
                            placeholder="Contraseña del usuario"
                            onChange={(e) => setContraseña(e.target.value)}
                            value={contraseña}
                            className="input-login"
                            required
                        />
                        <img src="icons/key.svg" alt="contraseña del usuario"/>
                    </div>
                    <Link to='/recuperar_contraseña' className='roboto-bold link-login'>¿Ha olvidado tu contraseña?</Link>
                </div>
                <p className='roboto-bold error-message'>{mensajeError}</p>
                <button className="button-submit roboto-bold" type="submit">INGRESAR</button>
                <p>No tengo cuenta <Link to={'/registro'} className='roboto-bold link-login'>Crear una cuenta</Link></p>
            </form>
        </section>
    )
}

export default Login;