import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { postDataWithToken } from "../services/Api";
import { UserContext } from "../context/UserContext";
import Alertas from "../components/Alertas";


const CambioUsuarioRoot = () => {
    const { token, updateUserData} = useContext(UserContext);
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        usuario: "",
        contraseña: "",
        nuevoUsuario: "",
        confirmarUsuario: ""
    });
    const [mensajeError, setMensajeError] = useState({
        usuario: "",
        contraseña: "",
        nuevoUsuario: "",
        confirmarUsuario: "",
        general: ""
    });

    const regex_nombreUsuario= /^[A-Za-z0-9]+([A-Za-z0-9]+)*$/;
    const validateField = (name, value) => {
        let error = "";

        switch (name) {
            case "nuevoUsuario":
                if (value.length < 6 || value.length > 20 || !regex_nombreUsuario.test(value)) {
                    error = "Nombre de usuario inválido. Debe tener entre 6 y 20 caracteres, y solo puede contener letras y números";
                }
                break;
            case "confirmarUsuario":
                if (value !== formData.nuevoUsuario) {
                    error = "Los usuarios no coinciden";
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

    const submitChangeUser = async () => {
        const data = {
            "usuarioActual": formData.usuario,
            "contrasenaActual": formData.contraseña,
            "nuevoUsuario": formData.nuevoUsuario,
            "confirmarUsuario": formData.confirmarUsuario
        };
        try {
            const response = await postDataWithToken("/api/cambiar_nombre_usuario_root", data,token );
            setSuccess("¡Cambio exitoso de nombre de usuario!");
            updateUserData();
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
        const {usuario, contraseña, nuevoUsuario, confirmarUsuario } = formData;
        
        if (contraseña === "" || nuevoUsuario === "" || confirmarUsuario === "" || usuario === "") {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Debes llenar todos los campos"
            }));
            return;
        }

        if (nuevoUsuario !== confirmarUsuario) {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Los usuarios no coinciden"
            }));
            return;
        }

        if (!mensajeError.contraseña && !mensajeError.nuevoUsuario && !mensajeError.confirmarUsuario) {
            submitChangeUser();
        }

    };
    
    return (
        <section className="section-password" style={{backgroundImage:"none"}}>
            <form className='container-password' onSubmit={handleSubmit}>
                <h1 style={{ textAlign: 'center' }} className='title'>CAMBIO DE USUARIO/ID</h1>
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
                    <label className="roboto-bold label-password">Nuevo usuario</label>
                    <div className="control-password">
                        <input
                            type="text"
                            name="nuevoUsuario"
                            placeholder="Ingrese nuevo nombre de usuario"
                            onChange={handleChange}
                            value={formData.nuevoUsuario}
                            className="input-password"
                            required
                        />
                    </div>
                </div>
                {mensajeError.nuevoUsuario && <p className="roboto-bold error-message message-password">{mensajeError.nuevoUsuario}</p>}
                <div className="field-container-password">
                    <label className="roboto-bold label-password">Confirmar usuario</label>
                    <div className="control-password">
                        <input
                            type="text"
                            name="confirmarUsuario"
                            placeholder="Confirme nuevo nombre de usuario"
                            onChange={handleChange}
                            value={formData.confirmarUsuario}
                            className="input-password"
                            autoComplete="off"
                            onPaste={(e) => e.preventDefault()}  // Desactiva pegar
                            onCopy={(e) => e.preventDefault()}  // Desactiva copiar
                            required
                        />
                    </div>
                </div>
                {mensajeError.confirmarUsuario && <p className="roboto-bold error-message message-password">{mensajeError.confirmarUsuario}</p>}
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

export default CambioUsuarioRoot;