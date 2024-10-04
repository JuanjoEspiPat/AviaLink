import { useEffect, useState } from 'react';
import '../styles/Password.css';
import { Link, useLocation, useNavigate} from 'react-router-dom';
import { postData } from '../services/Api';
import Alertas from '../components/Alertas';
import CircularProgress from '@mui/material/CircularProgress';

const RecuperarContrasena = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const token = new URLSearchParams(location.search).get('recuperar');
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        email: "",
        confirmarEmail: "",
        contraseña: "",
        confirmarContraseña: ""
    });
    const [mensajeError, setMensajeError] = useState({
        email: "",
        confirmarEmail: "",
        contraseña: "",
        confirmarContraseña: "",
        general: ""
    });
    const [loading, setLoading] = useState(); // Estado para manejar la carga

    const regex_email = /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/;
    const regex_contraseña= /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    const validateField = (name, value) => {
        let error = "";

        switch (name) {
            case "email":
                if (!regex_email.test(value)) {
                    error = "Correo electrónico no válido";
                }
                break;
            case "confirmarEmail":
                if (value !== formData.email) {
                    error = "Los correos no coinciden";
                }
                break;
            case "contraseña":
                if (!regex_contraseña.test(value)) {
                    error = "La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un caracter especial";
                }
                break;
            case "confirmarContraseña":
                if (value !== formData.contraseña) {
                    error = "Las contraseñas no coinciden";
                }
                break;
            default:
                break;
        }
        return error;
    };

    const handleChange = (e) => {
        setMensajeError(prevErrors => ({ ...prevErrors, general: "" }));
        const { name, value } = e.target;
        setFormData(prevState => ({ ...prevState, [name]: value }));

        const error = validateField(name, value);
        setMensajeError(prevErrors => ({
            ...prevErrors,
            [name]: error
        }));
    };

    const submitRecoverPasswordEmail = async () => {
        const data = {
            "correoElectronico": formData.email,
            "confirmarCorreoElectronico": formData.confirmarEmail
        };

        setLoading(true); // Inicia la carga

        try {
            const response = await postData("/api/enviar_correo_recuperar_contrasena", data);
            setSuccess("¡Correo enviado! Revisa tu bandeja de entrada para recuperar tu contraseña.");
        } catch (error) {
            if (error.response) {
                const status = error.response.status;
                if (status === 404) {
                    setMensajeError(prevErrors => ({
                        ...prevErrors,
                        general: "El correo electrónico no está registrado"
                    }));
                } else {
                    setMensajeError(prevErrors => ({
                        ...prevErrors,
                        general: "Ocurrió un error inesperado. Por favor, intenta de nuevo."
                    }));
                }
            } else if (error.request) {
                setMensajeError(prevErrors => ({
                    ...prevErrors,
                    general: "No se recibió respuesta del servidor. Verifica tu conexión."
                }));
            } else {
                setMensajeError(prevErrors => ({
                    ...prevErrors,
                    general: "Ocurrió un error inesperado. Por favor, intenta de nuevo."
                }));
            }
        } finally {
            setLoading(false); // Finaliza la carga
        }
    };

    const submitRecoverPassword = async () => {
        const data = {
            "nuevaContrasena": formData.contraseña,
            "confirmarContrasena": formData.confirmarContraseña,
            "token": token
        };
        setLoading(true); // Inicia la carga
        try {
            const response = await postData(`/api/guardar_nueva_contrasena/${token}`, data);
            setSuccess("¡Contraseña actualizada! Ahora puedes iniciar sesión.");
        } catch (error) {
            if (error.response) {
                const status = error.response.status;
                if (status === 404) {
                    setMensajeError(prevErrors => ({
                        ...prevErrors,
                        general: "El código de recuperación de cuenta no es válido"
                    }));
                } else if (status === 500) {
                    setMensajeError(prevErrors => ({
                        ...prevErrors,
                        general: "La nueva contraseña no puede ser igual a la actual"
                    }));
                } else if (status === 400){
                    setMensajeError(prevErrors => ({
                        ...prevErrors,
                        general: "El código de recuperación de cuenta ha expirado"
                    }));
                } else {
                    setMensajeError(prevErrors => ({
                        ...prevErrors,
                        general: "Ocurrió un error inesperado. Por favor, intenta de nuevo."
                    }));
                }
            } else if (error.request) {
                setMensajeError(prevErrors => ({
                    ...prevErrors,
                    general: "No se recibió respuesta del servidor. Verifica tu conexión."
                }));
            } else {
                setMensajeError(prevErrors => ({
                    ...prevErrors,
                    general: "Ocurrió un error inesperado. Por favor, intenta de nuevo."
                }));
            }
        } finally {
            setLoading(false); // Finaliza la carga
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const { email, confirmarEmail, contraseña, confirmarContraseña } = formData;
        
        if (token === null && (email === "" || confirmarEmail === "")) {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Debes llenar todos los campos"
            }));
            return;
        }

        if (token === null && (email !== confirmarEmail)) {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Los correos no coinciden"
            }));
            return;
        }

        if (!mensajeError.email && !mensajeError.confirmarEmail && token === null) {
            submitRecoverPasswordEmail();
        }

        if (token !== null && (contraseña === "" || confirmarContraseña === "")) {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Debes llenar todos los campos"
            }));
            return;
        }

        if (token !== null && (contraseña !== confirmarContraseña)) {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Las contraseñas no coinciden"
            }));
            return;
        }

        if (!mensajeError.contraseña && !mensajeError.confirmarContraseña && token !== null) {
            submitRecoverPassword();
        }
    };

    return (
        <section className='section-password'>
            {/* Formulario para recuperar contraseña - Mostrar si no hay token*/
            token === null ? (
            <form className='container-password' onSubmit={handleSubmit}>
                <h1 style={{ textAlign: 'center' }} className='title'>RECUPERAR CONTRASEÑA</h1>

                <div className="field-container-password">
                    <label className="roboto-bold label-password">Correo Electrónico</label>
                    <div className="control-password">
                        <input
                            type="email"
                            name="email"
                            placeholder="Correo electrónico"
                            onChange={handleChange}
                            value={formData.email}
                            className="input-password"
                            required
                        />
                    </div>
                </div>
                {mensajeError.email && <p className="roboto-bold error-message message-password">{mensajeError.email}</p>}

                <div className="field-container-password">
                    <label className="roboto-bold label-password">Confirmar correo</label>
                    <div className="control-password">
                        <input
                            type="email"
                            name="confirmarEmail"
                            placeholder="Confirmar correo electrónico"
                            onChange={handleChange}
                            value={formData.confirmarEmail}
                            className="input-password"
                            autoComplete="off"
                            onPaste={(e) => e.preventDefault()}  // Desactiva pegar
                            onCopy={(e) => e.preventDefault()}  // Desactiva copiar
                            required
                        />
                    </div>
                </div>
                {mensajeError.confirmarEmail && <p className="roboto-bold error-message message-password">{mensajeError.confirmarEmail}</p>}
                {mensajeError.general && <p className="roboto-bold error-message message-password">{mensajeError.general}</p>}
                <div className="field-container-password">
                    <Link to={'/login'} className='roboto-bold btn-cancel btn-password button-submit'>CANCELAR</Link>
                    <button type="submit" className="roboto-bold btn-password button-submit">ENVIAR</button>
                    {loading && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                        <CircularProgress color="inherit"/>
                    </div>
                    )}
                </div>
            </form>
            ) : (
            <form className='container-password' onSubmit={handleSubmit}>
                <h1 style={{ textAlign: 'center' }} className='title'>RECUPERAR CONTRASEÑA</h1>

                <div className="field-container-password">
                    <label className="roboto-bold label-password">Nueva contraseña</label>
                    <div className="control-password">
                        <input
                            type="password"
                            name="contraseña"
                            placeholder="Contraseña"
                            onChange={handleChange}
                            value={formData.contraseña}
                            className="input-password"
                            required
                        />
                    </div>
                </div>
                {mensajeError.contraseña && <p className="roboto-bold error-message message-password">{mensajeError.contraseña}</p>}

                <div className="field-container-password">
                    <label className="roboto-bold label-password">Confirmar contraseña</label>
                    <div className="control-password">
                        <input
                            type="password"
                            name="confirmarContraseña"
                            placeholder="Confirmar contraseña"
                            onChange={handleChange}
                            value={formData.confirmarContraseña}
                            className="input-password"
                            autoComplete="off"
                            onPaste={(e) => e.preventDefault()}  // Desactiva pegar
                            onCopy={(e) => e.preventDefault()}  // Desactiva copiar
                            required
                        />
                    </div>
                </div>
                {mensajeError.confirmarContraseña && <p className="roboto-bold error-message message-password">{mensajeError.confirmarContraseña}</p>}
                {mensajeError.general && <p className="roboto-bold error-message message-password">{mensajeError.general}</p>}
                <div className="field-container-password">
                    <Link to={'/login'} className='roboto-bold btn-cancel btn-password button-submit'>CANCELAR</Link>
                    <button type="submit" className="roboto-bold btn-password button-submit">GUARDAR</button>
                    {loading && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                        <CircularProgress color="inherit"/>
                    </div>
                    )}
                </div>
            </form>
            )
            }
            {success !== "" && <Alertas mensaje={success} redirige={true} link="/login" />}
        </section>
    );
};

export default RecuperarContrasena;
