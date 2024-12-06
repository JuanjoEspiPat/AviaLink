import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { postData } from "../services/Api";
import Alertas from "../components/Alertas";

// Regular expression validation patterns
const regex = {
    nombres: /^[A-Za-zÁÉÍÓÚáéíóúñÑ]+([ '-][A-Za-zÁÉÍÓÚáéíóúñÑ]+)*$/,
    email: /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/,
    documento: /^[0-9]*$/,
    telefono: /^[0-9]+$/,
};

const CheckInRapido = () => {
    // Initialize state with a more explicit structure
    const [formData, setFormData] = useState({
        pasajeros: [{
            tipoDocumento: "",
            numeroDocumento: "",
            Nombres: "",
            Apellidos: ""
        }],
        idVuelo: "",
        clase: ""
    });

    const [errors, setErrors] = useState({});
    const [error, setError] = useState("");
    const [alerta, setAlerta] = useState("");

    const location = useLocation();
    const navigate = useNavigate();
    const { idVuelo, clase} = location.state || {};

    if (!idVuelo || !clase) {
        return <Navigate to="/" />;
    }

    useEffect(() => {
        setFormData(prevState => ({
            ...prevState,
            idVuelo,
            clase
        }));
    }, [idVuelo, clase]);

    // Validate individual form fields
    const validateField = (name, value) => {
        let error = "";
        
        switch (name) {
            case "nombre":
                if (!regex.nombres.test(value) || value.length > 30) {
                    error = "Nombre no válido. Solo se permiten letras, espacios, y un máximo de 30 caracteres";
                }
                break;
            case "apellido":
                if (!regex.nombres.test(value) || value.length > 30) {
                    error = "Apellido no válido. Solo se permiten letras, espacios, y un máximo de 30 caracteres";
                }
                break;
            case "numeroDocumento":
                if (!regex.documento.test(value) || value.length < 6 || value.length > 10) {
                    error = "Número de documento no válido. Debe tener entre 6 y 10 dígitos.";
                }
                break;
            default:
                break;
        }
        return error;
    };

    // Handle form field changes
    const handleChange = (e) => {
        setError("");
        const { name, value } = e.target;

        // Update form data while preserving existing structure
        setFormData(prevState => ({
            ...prevState,
            pasajeros: prevState.pasajeros.map((pasajero, index) => {
                // Update specific fields for the first passenger
                if (index === 0) {
                    switch (name) {
                        case "tipoDocumento":
                            return { ...pasajero, tipoDocumento: value };
                        case "numeroDocumento":
                            return { ...pasajero, numeroDocumento: value };
                        case "nombre":
                            return { ...pasajero, Nombres: value };
                        case "apellido":
                            return { ...pasajero, Apellidos: value };
                        default:
                            return pasajero;
                    }
                }
                return pasajero;
            })
        }));

        // Validate the field and manage errors
        const error = validateField(name, value);
        if (error) {
            setErrors(prev => ({...prev, [name]: error}));
        } else {
            setErrors(prev => {
                const newErrors = {...prev};
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    // Handle form submission
    const handleSubmitRapido = (e) => {
        console.log(formData);
        e.preventDefault();
        
        if (Object.keys(errors).length > 0) {
            setError("Por favor, corrija los errores en el formulario antes de enviarlo.");
            return;
        }

        SubmitCheckIn();
        
    };

    const SubmitCheckIn = async () => {
        try {
            const response = await postData("/api/checkin", formData);
            setAlerta("Check-in realizado con éxito");
        } catch (error) {
            if (error.response) {
                setError(error.response.data.detail);
            } else {
            setError("Error al realizar el check-in. Por favor, intenta nuevamente.");
            }
        }
    }

    return (
        <section className="section-check-in">
            <h1 className="title">Check-in Rapido</h1>
            <form className="pasajero-form" onSubmit={handleSubmitRapido}>
                <div className="roboto-bold field-group">
                    <div className='pasajero-tittle'>
                            <img src="/icons/user_black.svg" alt="pasajero" />
                            <h2>Información del pasajero</h2>
                    </div>
                    <div className="field-item">
                        <label htmlFor="tipoDocumento">Tipo de Documento:</label>
                        <select 
                            id="tipoDocumento" 
                            name="tipoDocumento" 
                            onChange={handleChange}
                            required
                        >
                            <option value="">Seleccionar</option>
                            <option value="Tarjeta de identidad">Tarjeta de identidad</option>
                            <option value="Pasaporte">Pasaporte</option>
                            <option value="Cédula">Cédula</option>
                        </select>
                        {errors.tipoDocumento && 
                            <span className="roboto-bold error-message">{errors.tipoDocumento}</span>
                        }
                    </div>

                    <div className="field-item">
                        <label htmlFor="numeroDocumento">Número de Documento:</label>
                        <input 
                            type="text" 
                            id="numeroDocumento" 
                            name="numeroDocumento" 
                            onChange={handleChange}
                            required 
                        />
                        {errors.numeroDocumento && 
                            <span className="roboto-bold error-message">{errors.numeroDocumento}</span>
                        }
                    </div>

                    <div className="field-item">
                        <label htmlFor="nombre">Nombres:</label>
                        <input 
                            type="text" 
                            id="nombre" 
                            name="nombre" 
                            onChange={handleChange}
                            required 
                        />
                        {errors.nombre && 
                            <span className="roboto-bold error-message">{errors.nombre}</span>
                        }
                    </div>

                    <div className="field-item">
                        <label htmlFor="apellido">Apellidos:</label>
                        <input 
                            type="text" 
                            id="apellido" 
                            name="apellido" 
                            onChange={handleChange}
                            required 
                        />
                        {errors.apellido && 
                            <span className="roboto-bold error-message">{errors.apellido}</span>
                        }
                    </div>
                </div>
                <button className='roboto-bold button-submit' type="submit">Enviar</button>
            </form>
            {error !== "" && <p className="roboto-bold error-message">{error}</p>}
            {alerta !== "" && <Alertas mensaje={alerta} redirige = {true} link={'/'}/>}
        </section>
    );
};

export default CheckInRapido;