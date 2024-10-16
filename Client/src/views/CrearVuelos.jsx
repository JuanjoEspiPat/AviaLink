import { useContext, useState, useEffect } from "react";
import { UserContext } from "../context/UserContext";
import { Link } from "react-router-dom"; 
import { postDataWithToken } from "../services/Api";
import Alertas from "../components/Alertas";
import { getCities } from "../services/CiudadesColombia";


const CrearVuelos = () => {
    const [formData, setFormData] = useState({
        fecha: "",
        hora: "",
        ciudadOrigen: "",
        ciudadDestino: "",
        tipoVuelo: "",
        costoClaseEconomica: 0,
        costoPrimeraClase: 0
    });

    const [errors, setErrors] = useState({
        fecha: "",
        hora: "",
        ciudadOrigen: "",
        ciudadDestino: "",
        tipoVuelo: "",
        costoClaseEconomica: "",
        costoPrimeraClase: "",
        fechaHora: ""
    });

    const [mensajeError, setMensajeError] = useState({});
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [codigoVuelo, setCodigoVuelo] = useState("");
    const [tiempoVuelo, setTiempoVuelo] = useState("");
    const [ciudadesOrigen, setCiudadesOrigen] = useState([]);
    const [ciudadesDestino, setCiudadesDestino] = useState([]);
    const {token, updateUserData} = useContext(UserContext); 
    
    useEffect(() => {
        const fetchData = async () => {
            if (token) {
                const userResponse = await fetchUser(token);
                if (!userResponse) {
                    setIdUsuario(null);
                } else {
                setIdUsuario(userResponse.idUsuario);
                }
            } else {
                setIdUsuario(null);
            }
        };
    
        fetchData();
    }, [token]);

    useEffect(() => {
        //Limpiar campos
        setFormData({
            fecha: "",
            hora: "",
            ciudadOrigen: "",
            ciudadDestino: "",
            tipoVuelo: "",
            costoClaseEconomica: 0,
            costoPrimeraClase: 0
        });

        setErrors({
            fecha: "",
            hora: "",
            ciudadOrigen: "",
            ciudadDestino: "",
            tipoVuelo: "",
            costoClaseEconomica: "",
            costoPrimeraClase: "",
            fechaHora: ""
        });
    }, [success]);
    

    useEffect(() => {
        const fetchCiudades = async () => {
            try {
                if (formData.tipoVuelo === "Nacional") {
                    const ciudades = [
                        "Leticia",
                        "Medellín",
                        "Arauca",
                        "Barranquilla",
                        "Cartagena de Indias",
                        "Tunja",
                        "Manizales",
                        "Florencia",
                        "Yopal",
                        "Popayán",
                        "Valledupar",
                        "Quibdó",
                        "Montería",
                        "Bogotá",
                        "Puerto Inírida",
                        "San José del Guaviare",
                        "Neiva",
                        "Riohacha",
                        "Santa Marta",
                        "Villavicencio",
                        "Pasto",
                        "Cúcuta",
                        "Mocoa",
                        "Armenia",
                        "Pereira",
                        "San Andrés",
                        "Bucaramanga",
                        "Sincelejo",
                        "Ibagué",
                        "Cali",
                        "Mitú",
                        "Puerto Carreño"
                    ];                    
                    setCiudadesOrigen(ciudades);
                    setCiudadesDestino(ciudades);
                } else if (formData.tipoVuelo === "Internacional") {
                    const ciudadesOrigen = [
                        "Pereira",
                        "Bogotá",
                        "Medellín",
                        "Cali",
                        "Cartagena de Indias"
                    ];
                    const ciudadesDestino = [
                        "Madrid",
                        "Londres",
                        "New York",
                        "Buenos Aires",
                        "Miami"
                    ];
                    setCiudadesOrigen(ciudadesOrigen);
                    setCiudadesDestino(ciudadesDestino);
                }

            } catch (error) {
                console.error("Error al obtener las ciudades:", error);
            }
        };

        if (formData.tipoVuelo) {
            fetchCiudades();
        } 
    }, [formData.tipoVuelo]);

    useEffect(() => {
        const fetchCodigoVuelo = async () => {
            try {
                const response = await fetch("http://localhost:8000/api/numero_vuelos"); // Cambia esto por tu endpoint
                const data = await response.json();
                setCodigoVuelo(data.codigoVuelo); // Suponiendo que el dato deseado es data.codigoVuelo
                setFormData((prev) => ({ ...prev, codigoVuelo: data.codigoVuelo })); // Almacena en formData si es necesario
            } catch (error) {
                console.error("Error al obtener el código de vuelo:", error);
            }
        };

        fetchCodigoVuelo();
    }, [success]);

    useEffect(() => {
        const fetchTiempoVuelo = async () => {
            try {
                // Define los valores de las ciudades de origen y destino
                const origen = formData.ciudadOrigen; 
                const destino = formData.ciudadDestino; 
    
                // Construye la URL con los parámetros de consulta
                const url = `http://localhost:8000/api/tiempo-vuelo?origen=${encodeURIComponent(origen)}&destino=${encodeURIComponent(destino)}`;
    
                const response = await fetch(url);
                const data = await response.json();
                
                const convertirAHorasYMinutos = (tiempoEnHoras) => {
                    const horas = Math.floor(tiempoEnHoras); // Parte entera: horas
                    const minutos = Math.round((tiempoEnHoras - horas) * 60); // Parte decimal convertida a minutos
                    
                    if (horas && minutos) {
                        return `${horas}h ${minutos}min`;
                    } else if (horas === 0){
                        return `${minutos}min`;
                    } else if (!horas && !minutos){
                        return "0h 0min";
                    }

                };

                setTiempoVuelo(convertirAHorasYMinutos(data.tiempo_vuelo_horas));
                setFormData((prev) => ({ ...prev, tiempoVuelo: convertirAHorasYMinutos(data.tiempo_vuelo_horas) })); 
            } catch (error) {
                console.error("Error al obtener el tiempo de vuelo:", error);
            }
        };
    
        fetchTiempoVuelo();
    }, [ formData.ciudadOrigen, formData.ciudadDestino]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setMensajeError((prev) => ({ ...prev, [name]: error }));
        setFormData({ ...formData, [name]: value });

        const error = validateFields(name, value);
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: error,
        }));
    };

    const handleDateTimeChange = (e) => {
        const { name, value } = e.target;
        setMensajeError((prev) => ({ ...prev, [name]: error }));
        setFormData({ ...formData, [name]: value });
        
        let error = ""; 

        const fecha = name === "fecha" ? value : formData.fecha;
        const hora = name === "hora" ? value : formData.hora;
        
        
        // Solo valida si ambos campos tienen valor
        if (fecha && hora) {
            error = validateFields("fechaHora", {
                fecha,
                hora,
            });
        } else if (!fecha) {
            error = "La fecha es requerida";
        } else if (!hora) {
            error = "La hora es requerida";
        } 

        setErrors((prevErrors) => ({
            ...prevErrors,
            fechaHora: error,
        }));
    };
    
    const validateFields = (name, value) => {
        let error = ""; //Almacena el mensaje de error
        switch (name) {
            case "costoPrimeraClase":
                if (value <= 0 || isNaN(value)) {
                    error = "El costo debe ser mayor a 0";
                }
                break;
            case "costoClaseEconomica":
                if (value <= 0 || isNaN(value)) {
                    error = "El costo debe ser mayor a 0";
                }
                break;
            case "fechaHora":
                const { fecha, hora } = value; // Asumiendo que `value` es un objeto con `fecha` y `hora`
                if (fecha && hora) {
                    // Crear una fecha a partir de los valores de `fecha` y `hora`
                    const fechaHoraIngresada = new Date(`${fecha}T${hora}`);
                    const fechaHoraActual = new Date();
            
                    if (fechaHoraIngresada < fechaHoraActual) {
                        error = "La fecha y la hora no pueden ser anteriores a la actual";
                    }
                }
                break;
            case "ciudadOrigen":
                if (!value) {
                    error = "La ciudad de origen es requerida";
                }
                break;
            case "ciudadDestino":
                if (!value) {
                    error = "La ciudad de destino es requerida";
                }
                break;
            case "tipoVuelo":
                if (!value) {
                    error = "El tipo de vuelo es requerido";
                }
                break;
            default:
                break;
        }
        return error;
    };


    const submitRegistration = async () => {
        const data = {
            "fecha": formData.fecha,
            "hora": formData.hora,
            "ciudadOrigen": formData.ciudadOrigen,
            "ciudadDestino": formData.ciudadDestino,
            "tipoVuelo": formData.tipoVuelo,
            "costoClaseEconomica": formData.costoClaseEconomica,
            "costoPrimeraClase": formData.costoPrimeraClase
        };

        try {
            const response = await postDataWithToken("/api/vuelos/", data, token); 
            setSuccess('Vuelo creado con éxito');
            updateUserData();
        } catch (error) {
            setSuccess("");
            if (error.response) {
                if (error.response.data.detail === "Tipo de vuelo no válido") {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Elija una opción de vuelo válida" }));
                } else {
                    setError(error.response.data.detail || 'Error en la solicitud');
                }
            } else if (error.request) {
                setError('No se recibió respuesta del servidor');
            } else {
                setError('Ocurrió un error inesperado');
            }
        }
    };


    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        const newErrors = {};
        Object.keys(formData).forEach(key => {
            const error = validateFields(key, formData[key]);
            if (error) newErrors[key] = error;
        });
        // Validar la combinación de fecha y hora
        const fecha = formData.fecha;
        const hora = formData.hora;
        if (fecha && hora) {
            const fechaHoraError = validateFields("fechaHora", { fecha, hora });
            if (fechaHoraError) {
                newErrors.fechaHora = fechaHoraError;
            }
        } else if (!fecha && !hora) {
            newErrors.fechaHora = "La fecha y la hora son requeridas";
        }
        
        if (Object.keys(newErrors).length === 0) {
            submitRegistration();
        } else {
            setErrors(newErrors);
        }
    };

    return (
        <section className="section-vuelo" style={{ backgroundImage: "none" }}>
            <form className='container-vuelo' onSubmit={handleSubmit} style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
                <h1 style={{ textAlign: 'center', color: 'red' }} className='title'>CREAR VUELO</h1>
                <div className="field-container-vuelo" style={{ display: 'flex', alignItems: 'center', marginRight: '20px' }}>
                    <label id="codigo_vuelo" className="roboto-bold label-vuelo" style={{width: '20%'}}s>Código de vuelo</label>
                    <div className="control-vuelo" style={{width: '100%'}}>
                        <input
                            id = "codigo_vuelo"
                            type="text"
                            name="codigoVuelo"
                            placeholder={codigoVuelo || "Cargando..."}
                            onChange={handleChange}
                            value={formData.codigoVuelo}
                            className="input-password"
                            readOnly
                        />
                    </div>
                </div>
                <div className="field-container-vuelo field-container-fecha-hora" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginTop: '10px' }}>
                    <div className='label-vuelo-min' style={{ display: 'flex', alignItems: 'center', marginRight: '30%' }}>
                        <label id="fecha" className="roboto-bold label-vuelo" style={{ marginRight: '30%'}}>Fecha</label>
                        <div className="control-vuelo">
                            <input
                                id = "fecha"
                                type="date"
                                name="fecha"
                                onChange={handleDateTimeChange}
                                value={formData.fecha}
                                className="input-password"
                            />
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <label id="hora" className="roboto-bold label-vuelo" style={{ marginRight: '30%'}}>Hora</label>
                        <div className="control-vuelo">
                            <input
                                id = "hora"
                                type="time"
                                name="hora"
                                onChange={handleDateTimeChange}
                                value={formData.hora} 
                                className="input-password"
                            />
                        </div> 
                    </div>
                </div>
                <p className="roboto-bold error-message">{errors.fechaHora}</p>
                <div className="field-container-vuelo" style={{ display: 'flex', alignItems: 'center', marginRight: '20px', marginTop: '10px' }}>
                    <label id="tipoVuelo" className="roboto-bold label-vuelo" style={{width: '20%'}}>Tipo Vuelo</label>
                    <div className="control-vuelo" style={{width: '100%'}}>
                        <select
                            id = "tipoVuelo"
                            name="tipoVuelo"
                            onChange={handleChange}
                            value={formData.tipoVuelo} 
                            className="input-password"
                        >
                            <option value="">Seleccione un tipo</option>
                            <option value="Nacional">Nacional</option>
                            <option value="Internacional">Internacional</option>
                        </select>
                    </div>
                </div>
                <p className="roboto-bold error-message">{errors.tipoVuelo}</p>
                <div className="field-container-vuelo" style={{ display: 'flex', alignItems: 'center', marginRight: '20px', marginTop: '10px' }}>
                    <label id="ciudadOrigen" className="roboto-bold label-vuelo" style={{width: '20%'}}>Ciudad de origen</label>
                    <div className="control-vuelo" style={{width: '100%'}}>
                        <select
                            id="ciudadOrigen"
                            name="ciudadOrigen"
                            onChange={handleChange}
                            value={formData.ciudadOrigen}
                            className="input-password"
                        >
                            <option value="">Seleccione una ciudad</option>
                            {ciudadesOrigen.map((ciudad, index) => (
                                <option key={index} value={ciudad}>
                                    {ciudad}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <p className="roboto-bold error-message">{errors.ciudadOrigen}</p>
                <div className="field-container-vuelo" style={{ display: 'flex', alignItems: 'center', marginRight: '20px', marginTop: '10px' }}>
                    <label id="ciudadDestino" className="roboto-bold label-vuelo" style={{width: '20%'}}>Ciudad de destino</label>
                    <div className="control-vuelo" style={{width: '100%'}}>
                        <select
                            id = "ciudadDestino"
                            name="ciudadDestino"
                            onChange={handleChange}
                            value={formData.ciudadDestino}
                            className="input-password"
                        >
                            <option value="">Seleccione una ciudad</option>
                            {ciudadesDestino.map((ciudad, index) => (
                                <option key={index} value={ciudad}>
                                    {ciudad}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <p className="roboto-bold error-message">{errors.ciudadDestino}</p>
                <div className="field-container-vuelo" style={{ display: 'flex', alignItems: 'center', marginRight: '20px' }}>
                    <label id="tiempo_vuelo" className="roboto-bold label-vuelo" style={{width: '20%'}}s>Tiempo de vuelo</label>
                    <div className="control-vuelo" style={{width: '100%'}}>
                        <input
                            id = "tiempo_vuelo"
                            type="text"
                            name="tiempoVuelo"
                            placeholder={tiempoVuelo || "Cargando..."}
                            onChange={handleChange}
                            value={formData.tiempoVuelo}
                            className="input-password"
                            readOnly
                        />
                    </div>
                </div>
                <div className="field-container-vuelo" style={{ display: 'flex', alignItems: 'center', marginRight: '20px', marginTop: '10px' }}>
                    <label id="costoClaseEconomica" className="roboto-bold label-vuelo" style={{width: '20%'}}>Costo clase económica</label>
                    <div className="control-vuelo" style={{width: '100%'}}>
                        <input
                            id = "costoClaseEconomica"
                            type="text"
                            name="costoClaseEconomica"
                            onChange={handleChange}
                            value={formData.costoClaseEconomica}
                            className="input-password"
                            style={{ width: '100%' }} 
                            placeholder="Ingrese el costo de la clase económica"
                        />
                    </div>
                </div>
                <p className="roboto-bold error-message">{errors.costoClaseEconomica}</p>
                <div className="field-container-vuelo" style={{ display: 'flex', alignItems: 'center', marginRight: '20px', marginTop: '10px' }}>
                    <label id="costoPrimeraClase" className="roboto-bold label-vuelo" style={{width: '20%'}}>Costo primera clase</label>
                    <div className="control-vuelo" style={{width: '100%'}}>
                        <input
                            id = "costoPrimeraClase"
                            type="text"
                            name="costoPrimeraClase"
                            onChange={handleChange}
                            value={formData.costoPrimeraClase}
                            className="input-password"
                            style={{ width: '100%' }} 
                            placeholder="Ingrese el costo de la primera clase"
                        />
                    </div>
                </div>
                <p className="roboto-bold error-message">{errors.costoPrimeraClase}</p>
                <div className="field-container-vuelo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginTop: '10px' }}>
                    <button className="button-submit row roboto-bold" type="submit">
                            CREAR VUELO
                    </button>
                    <button className="button-reset row roboto-bold" type="reset" style={{ marginLeft: '30px'}}>
                            CANCELAR
                    </button>
                </div>
                {success && (<Alertas mensaje={success} tipo="success"/>)} 
                {error && <Alertas mensaje={error} tipo="error"/>} 
            </form>
        </section>
    );    
};

export default CrearVuelos;
