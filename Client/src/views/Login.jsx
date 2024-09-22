import { Link } from 'react-router-dom';
import { useState } from 'react';

import '../styles/Login.css';

const Login = () => {

    const [nombreUsuario, setNombreUsuario] = useState("");
    const [contraseña, setContraseña] = useState("");
    const [mensajeError, setMensajeError] = useState("");

    return (
        <section className='section-login'>
            <form className='container-login'>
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
                    <Link to='/recuperar-contraseña' className='roboto-bold link-login'>¿Ha olvidado tu contraseña?</Link>
                </div>
                <p>{mensajeError}</p>
                <button className="button-submit roboto-bold" type="submit">INGRESAR</button>
                <p>No tengo cuenta <Link to={'/registro'} className='roboto-bold link-login'>Crear una cuenta</Link></p>
            </form>
        </section>
    )
}

export default Login;