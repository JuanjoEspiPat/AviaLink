import { useContext, useState } from "react";
import { Link } from "react-router-dom"; 
import { postDataWithToken } from "../services/Api";
import { UserContext } from "../context/UserContext";
import Alertas from "../components/Alertas";
import "../styles/CrearAdmin.css";


const CrearAdmin = () => {
    const { token} = useContext(UserContext);
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        dni: "",
        usuario: "",
        correo: "",
        confirmarCorreo: ""
    });
    const [mensajeError, setMensajeError] = useState({
        dni: "",
        usuario: "",
        correo: "",
        confirmarCorreo: "",
        general: ""
    });

    const regex_email= /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/;
    const regex_usuario= /^[A-Za-z0-9]+([A-Za-z0-9]+)*$/;
    const regex_dni= /^[0-9]*$/;

    const validateField = (name, value) => {
        let error = "";

        switch (name) {
            case "dni":
                if (value.length < 6 || value.length > 10 || !regex_dni.test(value)) {
                    error = "DNI inválido. Debe tener entre 6 y 10 dígitos";
                }
                break;
            case "usuario":
                if (value.length < 6 || value.length > 20 || !regex_usuario.test(value)) {
                    error = "Nombre de usuario inválido. Debe tener entre 6 y 20 caracteres, y solo puede contener letras y números";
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
            "dni": formData.dni,
            "nombreUsuario": formData.usuario,
            "correoElectronico": formData.correo,
        };
        setLoading(true); // Mostrar el círculo de carga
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
                } else if (error.response.data.detail === "El DNI ya está en uso") {
                    setMensajeError(prevErrors => ({
                        ...prevErrors,
                        general: "El DNI ya está en uso"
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
        } finally {
            setLoading(false); // Ocultar el círculo de carga
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const {dni, usuario, correo, confirmarCorreo } = formData;
        
        if (dni === "" || usuario === "" || correo === "" || confirmarCorreo === "") {
            setMensajeError(prevErrors => ({
                ...prevErrors,
                general: "Debes llenar todos los campos"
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

        submitCreateAdmin();
    };
    
    return (
        <section className="section-password" style={{backgroundImage:"none"}}>
            <form className='container-password' onSubmit={handleSubmit}>
                <h1 style={{ textAlign: 'center' }} className='title'>CREAR ADMINISTRADOR</h1>
                <div className="field-container-password">
                    <label className="roboto-bold label-password">DNI</label>
                    <input
                        type="text"
                        name="dni"
                        placeholder="Número de identificación del administrador"
                        onChange={handleChange}
                        value={formData.dni}
                        className="input-password control-password"
                        required
                    />
                </div>
                {mensajeError.dni && <p className="roboto-bold error-message message-password">{mensajeError.dni}</p>}
                <div className="field-container-password">
                    <label className="roboto-bold label-password">Usuario</label>
                    <input
                        type="text"
                        name="usuario"
                        placeholder="Usuario del administrador"
                        onChange={handleChange}
                        value={formData.usuario}
                        className="input-password control-password"
                        required
                    />
                </div>
                {mensajeError.usuario && <p className="roboto-bold error-message message-password">{mensajeError.usuario}</p>}
                <div className="field-container-password">
                    <label className="roboto-bold label-password">Correo</label>
                    <input
                        type="email"
                        name="correo"
                        placeholder="Correo del administrador"
                        onChange={handleChange}
                        value={formData.correo}
                        className="input-password control-password"
                        required
                    />
                </div>
                {mensajeError.correo && <p className="roboto-bold error-message message-password">{mensajeError.correo}</p>}
                <div className="field-container-password">
                    <label className="roboto-bold label-password">Confirmar correo</label>
                    <input
                        type="email"
                        name="confirmarCorreo"
                        placeholder="Confirmar correo"
                        onChange={handleChange}
                        value={formData.confirmarCorreo}
                        className="input-password control-password"
                        required
                    />
                </div>
                {mensajeError.confirmarCorreo && <p className="roboto-bold error-message message-password">{mensajeError.confirmarCorreo}</p>}
                {mensajeError.general && <p className="roboto-bold error-message message-password">{mensajeError.general}</p>}
                <div className="field-container-password">
                    <Link to={'/listado_administradores'} className='roboto-bold btn-cancel btn-password button-submit'>CANCELAR</Link>
                    <button type="submit" className="roboto-bold btn-password button-submit">
                        ACEPTAR
                    </button>
                </div>
                {loading && <div className="loading-circle"></div>}
            </form>
            {success !== "" && <Alertas mensaje={success} redirige={true} link="/listado_administradores" />}
        </section>
    )
}

export default CrearAdmin;