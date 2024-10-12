import { useContext, useState } from "react";
import { Link } from "react-router-dom"; 
import { postDataWithToken } from "../services/Api";
import { UserContext } from "../context/UserContext";
import Alertas from "../components/Alertas";


const CrearAdmin = () => {
    const { token} = useContext(UserContext);
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        usuario: "",
        contraseña: "",
        confirmarContraseña: "",
        correo: "",
        confirmarCorreo: ""
    });
    const [mensajeError, setMensajeError] = useState({
        usuario: "",
        contraseña: "",
        confirmarContraseña: "",
        correo: "",
        confirmarCorreo: "",
        general: ""
    });

    const regex_contraseña= /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    const regex_email= /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/;
    const regex_usuario= /^[A-Za-z0-9]+([A-Za-z0-9]+)*$/;
    const validateField = (name, value) => {
        let error = "";

        switch (name) {
            case "usuario":
                if (value.length < 6 || value.length > 20 || !regex_usuario.test(value)) {
                    error = "Nombre de usuario inválido. Debe tener entre 6 y 20 caracteres, y solo puede contener letras y números";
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
            case "correo":
                if (!regex_email.test(value)) {
                    error = "Correo inválido";
                }
                break;
            case "confirmarCorreo":
                if (value !== formData.correo) {
                    error = "Los correos no coinciden";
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

    const submitCreateAdmin = async () => {
        const data = {
            "nombreUsuario": formData.usuario,
            "contrasena": formData.contraseña,
            "correoElectronico": formData.correo,
        };
        try {
            const response = await postDataWithToken("/api/administrador", data,token );
            setSuccess("¡Administrador creado con exito!");
        } catch (error) {
            if (error.response) {
                const status = error.response.status;
                if (error.response.data.detail === "El correo electrónico ya está en uso") {
                    setMensajeError(prevErrors => ({
                        ...prevErrors,
                        general: "El correo electrónico ya está en uso"
                    }));
                } else if (status === 400) {
                    setMensajeError(prevErrors => ({
                        ...prevErrors,
                        general: error.response.data.detail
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
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const {usuario, contraseña, confirmarContraseña, correo, confirmarCorreo } = formData;
        
        if (usuario === "" || contraseña === "" || confirmarContraseña === "" || correo === "" || confirmarCorreo === "") {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Debes llenar todos los campos"
            }));
            return;
        }

        if (contraseña !== confirmarContraseña) {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Las contraseñas no coinciden"
            }));
            return;
        }

        if (correo !== confirmarCorreo) {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Los correos no coinciden"
            }));
            return;
        }

        if (!mensajeError.contraseña && !mensajeError.nuevaContraseña && !mensajeError.confirmarContraseña) {
            submitCreateAdmin();
        }

    };
    
    return (
        <section className="section-password" style={{backgroundImage:"none"}}>
            <form className='container-password' onSubmit={handleSubmit}>
                <h1 style={{ textAlign: 'center' }} className='title'>CREAR ADMINISTRADOR</h1>
                <div className="field-container-password">
                    <label className="roboto-bold label-password">Usuario</label>
                    <div className="control-password">
                        <input
                            type="text"
                            name="usuario"
                            placeholder="Usuario del administrador"
                            onChange={handleChange}
                            value={formData.usuario}
                            className="input-password"
                            required
                        />
                    </div>
                </div>
                {mensajeError.usuario && <p className="roboto-bold error-message message-password">{mensajeError.usuario}</p>}
                <div className="field-container-password">
                    <label className="roboto-bold label-password">Contraseña</label>
                    <div className="control-password">
                        <input
                            type="password"
                            name="contraseña"
                            placeholder="Contraseña del administrador"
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
                <div className="field-container-password">
                    <label className="roboto-bold label-password">Correo</label>
                    <div className="control-password">
                        <input
                            type="email"
                            name="correo"
                            placeholder="Correo del administrador"
                            onChange={handleChange}
                            value={formData.correo}
                            className="input-password"
                            required
                        />
                    </div>
                </div>
                {mensajeError.correo && <p className="roboto-bold error-message message-password">{mensajeError.correo}</p>}
                <div className="field-container-password">
                    <label className="roboto-bold label-password">Confirmar correo</label>
                    <div className="control-password">
                        <input
                            type="email"
                            name="confirmarCorreo"
                            placeholder="Confirmar correo"
                            onChange={handleChange}
                            value={formData.confirmarCorreo}
                            className="input-password"
                            required
                        />
                    </div>
                </div>
                {mensajeError.confirmarCorreo && <p className="roboto-bold error-message message-password">{mensajeError.confirmarCorreo}</p>}
                {mensajeError.general && <p className="roboto-bold error-message message-password">{mensajeError.general}</p>}
                <div className="field-container-password">
                    <Link to={'/listado_administradores'} className='roboto-bold btn-cancel btn-password button-submit'>CANCELAR</Link>
                    <button type="submit" className="roboto-bold btn-password button-submit">ACEPTAR</button>
                </div>
            </form>
            {success !== "" && <Alertas mensaje={success} redirige={true} link="/listado_administradores" />}
        </section>
    )
}

export default CrearAdmin;