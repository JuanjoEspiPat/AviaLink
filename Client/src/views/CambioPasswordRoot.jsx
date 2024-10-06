import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { postDataWithToken } from "../services/Api";
import { UserContext } from "../context/UserContext";
import Alertas from "../components/Alertas";


const CambioPasswordRoot = () => {
    const { token} = useContext(UserContext);
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        usuario: "",
        contraseña: "",
        nuevaContraseña: "",
        confirmarContraseña: ""
    });
    const [mensajeError, setMensajeError] = useState({
        usuario: "",
        contraseña: "",
        nuevaContraseña: "",
        confirmarContraseña: "",
        general: ""
    });

    const regex_contraseña= /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    const validateField = (name, value) => {
        let error = "";

        switch (name) {
            case "nuevaContraseña":
                if (!regex_contraseña.test(value)) {
                    error = "La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un caracter especial";
                }
                break;
            case "confirmarContraseña":
                if (value !== formData.nuevaContraseña) {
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

    const submitChangePassword = async () => {
        const data = {
            "nombreUsuario": formData.usuario,
            "contrasena": formData.contraseña,
            "nuevaContrasena": formData.nuevaContraseña,
            "confirmarContrasena": formData.confirmarContraseña
        };
        try {
            const response = await postDataWithToken("/api/root/cambiar_contrasena", data,token );
            setSuccess("¡Cambio exitoso de constraseña!");
        } catch (error) {
            if (error.response) {
                const status = error.response.status;
                if (error.response.data.detail === "Usuario root no encontrado") {
                    setMensajeError(prevErrors => ({
                        ...prevErrors,
                        usuario: "Usuario root no encontrado"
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
        const {usuario, contraseña, nuevaContraseña, confirmarContraseña } = formData;
        
        if (contraseña === "" || nuevaContraseña === "" || confirmarContraseña === "" || usuario === "") {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Debes llenar todos los campos"
            }));
            return;
        }

        if (nuevaContraseña !== confirmarContraseña) {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Las contraseñas no coinciden"
            }));
            return;
        }

        if (!mensajeError.contraseña && !mensajeError.nuevaContraseña && !mensajeError.confirmarContraseña) {
            submitChangePassword();
        }

    };
    
    return (
        <section className="section-password" style={{backgroundImage:"none"}}>
            <form className='container-password' onSubmit={handleSubmit}>
                <h1 style={{ textAlign: 'center' }} className='title'>CAMBIO DE CONTRASEÑA</h1>
                <div className="field-container-password">
                    <label className="roboto-bold label-password">Usuario Actual</label>
                    <div className="control-password">
                        <input
                            type="text"
                            name="usuario"
                            placeholder="Nombre de usuario actual"
                            onChange={handleChange}
                            value={formData.usuario}
                            className="input-password"
                            required
                        />
                    </div>
                </div>
                {mensajeError.usuario && <p className="roboto-bold error-message message-password">{mensajeError.usuario}</p>}
                <div className="field-container-password">
                    <label className="roboto-bold label-password">Contraseña Actual</label>
                    <div className="control-password">
                        <input
                            type="password"
                            name="contraseña"
                            placeholder="Contraseña Actual"
                            onChange={handleChange}
                            value={formData.contraseña}
                            className="input-password"
                            required
                        />
                    </div>
                </div>
                {mensajeError.contraseña && <p className="roboto-bold error-message message-password">{mensajeError.contraseña}</p>}

                <div className="field-container-password">
                    <label className="roboto-bold label-password">Nueva contraseña</label>
                    <div className="control-password">
                        <input
                            type="password"
                            name="nuevaContraseña"
                            placeholder="Ingrese nueva contraseña"
                            onChange={handleChange}
                            value={formData.nuevaContraseña}
                            className="input-password"
                            required
                        />
                    </div>
                </div>
                {mensajeError.nuevaContraseña && <p className="roboto-bold error-message message-password">{mensajeError.nuevaContraseña}</p>}
                <div className="field-container-password">
                    <label className="roboto-bold label-password">Confirmar contraseña</label>
                    <div className="control-password">
                        <input
                            type="password"
                            name="confirmarContraseña"
                            placeholder="Confirme nueva contraseña"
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
                    <Link to={'/perfil'} className='roboto-bold btn-cancel btn-password button-submit'>CANCELAR</Link>
                    <button type="submit" className="roboto-bold btn-password button-submit">GUARDAR</button>
                </div>
            </form>
            {success !== "" && <Alertas mensaje={success} redirige={true} link="/perfil" />}
        </section>
    )
}

export default CambioPasswordRoot;