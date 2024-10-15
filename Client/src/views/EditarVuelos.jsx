import { useContext, useState, useEffect } from "react";
import { UserContext } from "../context/UserContext";
import { useParams, useNavigate } from "react-router-dom";
import { getDataWithToken, putDataWithToken } from "../services/Api";
import Alertas from "../components/Alertas";

const EditarVuelos = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fecha: "",
        hora: "",
        ciudadOrigen: "",
        ciudadDestino: "",
        tipoVuelo: "",
        costoClaseEconomica: 0,
        costoPrimeraClase: 0,
        codigoVuelo: "",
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
    const [ciudadesOrigen, setCiudadesOrigen] = useState([]);
    const [ciudadesDestino, setCiudadesDestino] = useState([]);
    const { token } = useContext(UserContext);

    useEffect(() => {
        const fetchVueloData = async () => {
            try {
                const response = await getDataWithToken(`/api/vuelos/${id}`, token);
                const vueloData = response.data;
                setFormData({
                    fecha: vueloData.fecha,
                    hora: vueloData.hora,
                    ciudadOrigen: vueloData.ciudadOrigen,
                    ciudadDestino: vueloData.ciudadDestino,
                    tipoVuelo: vueloData.tipoVuelo,
                    costoClaseEconomica: vueloData.costoClaseEconomica,
                    costoPrimeraClase: vueloData.costoPrimeraClase,
                    codigoVuelo: vueloData.codigoVuelo,
                });
            } catch (error) {
                console.error("Error al obtener los datos del vuelo:", error);
                setError("No se pudo cargar la información del vuelo");
            }
        };

        if (id) {
            fetchVueloData();
        }
    }, [id, token]);

    useEffect(() => {
        const fetchCiudades = async () => {
            try {
                if (formData.tipoVuelo === "Nacional") {
                    const ciudades = [
                        "Leticia", "Medellín", "Arauca", "Barranquilla", "Cartagena de Indias",
                        "Tunja", "Manizales", "Florencia", "Yopal", "Popayán", "Valledupar",
                        "Quibdó", "Montería", "Bogotá", "Puerto Inírida", "San José del Guaviare",
                        "Neiva", "Riohacha", "Santa Marta", "Villavicencio", "Pasto", "Cúcuta",
                        "Mocoa", "Armenia", "Pereira", "San Andrés", "Bucaramanga", "Sincelejo",
                        "Ibagué", "Cali", "Mitú", "Puerto Carreño"
                    ];
                    setCiudadesOrigen(ciudades);
                    setCiudadesDestino(ciudades);
                } else if (formData.tipoVuelo === "Internacional") {
                    const ciudadesOrigen = [
                        "Pereira", "Bogotá", "Medellín", "Cali", "Cartagena de Indias"
                    ];
                    const ciudadesDestino = [
                        "Madrid", "Londres", "New York", "Buenos Aires", "Miami"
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

    const handleChange = (e) => {
        const { name, value } = e.target;
        setMensajeError((prev) => ({ ...prev, [name]: "" }));
        setFormData({ ...formData, [name]: value });

        const error = validateFields(name, value);
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: error,
        }));
    };

    const handleDateTimeChange = (e) => {
        const { name, value } = e.target;
        setMensajeError((prev) => ({ ...prev, [name]: "" }));
        setFormData({ ...formData, [name]: value });
        
        let error = ""; 

        const fecha = name === "fecha" ? value : formData.fecha;
        const hora = name === "hora" ? value : formData.hora;
        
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
        let error = "";
        switch (name) {
            case "costoPrimeraClase":
            case "costoClaseEconomica":
                if (value <= 0 || isNaN(value)) {
                    error = "El costo debe ser mayor a 0";
                }
                break;
            case "fechaHora":
                const { fecha, hora } = value;
                if (fecha && hora) {
                    const fechaHoraIngresada = new Date(`${fecha}T${hora}`);
                    const fechaHoraActual = new Date();
                    if (fechaHoraIngresada < fechaHoraActual) {
                        error = "La fecha y la hora no pueden ser anteriores a la actual";
                    }
                }
                break;
            case "ciudadOrigen":
            case "ciudadDestino":
                if (!value) {
                    error = `La ciudad de ${name === "ciudadOrigen" ? "origen" : "destino"} es requerida`;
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

    const submitUpdate = async () => {
        const data = {
            fecha: formData.fecha,
            hora: formData.hora,
            ciudadOrigen: formData.ciudadOrigen,
            ciudadDestino: formData.ciudadDestino,
            tipoVuelo: formData.tipoVuelo,
            costoClaseEconomica: formData.costoClaseEconomica,
            costoPrimeraClase: formData.costoPrimeraClase
        };

        try {
            await putDataWithToken(`/api/vuelos/${id}`, data, token);
            setSuccess('Vuelo actualizado con éxito');
            setTimeout(() => navigate('/lista-vuelos'), 2000);
        } catch (error) {
            setSuccess("");
            if (error.response) {
                setError(error.response.data.detail || 'Error en la solicitud');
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
            submitUpdate();
        } else {
            setErrors(newErrors);
        }
    };

    return (
        <section className="section-vuelo" style={{ backgroundImage: "none" }}>
            <form className='container-vuelo' onSubmit={handleSubmit} style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
                <h1 style={{ textAlign: 'center', color: 'red' }} className='title'>EDITAR VUELO</h1>
                <div className="field-container-vuelo" style={{ display: 'flex', alignItems: 'center', marginRight: '20px' }}>
                    <label id="codigo_vuelo" className="roboto-bold label-vuelo" style={{width: '20%'}}>Código de vuelo</label>
                    <div className="control-vuelo" style={{width: '100%'}}>
                        <input
                            id="codigo_vuelo"
                            type="text"
                            name="codigoVuelo"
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
                                id="fecha"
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
                                id="hora"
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
                            id="tipoVuelo"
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
                            id="ciudadDestino"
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
                <div className="field-container-vuelo" style={{ display: 'flex', alignItems: 'center', marginRight: '20px', marginTop: '10px' }}>
                    <label id="costoClaseEconomica" className="roboto-bold label-vuelo" style={{width: '20%'}}>Costo clase económica</label>
                    <div className="control-vuelo" style={{width: '100%'}}>
                        <input
                            id="costoClaseEconomica"
                            type="number"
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
                            id="costoPrimeraClase"
                            type="number"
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
                        ACTUALIZAR VUELO
                    </button>
                    <button className="button-reset row roboto-bold" type="button" onClick={() => navigate('/lista-vuelos')} style={{ marginLeft: '30px'}}>
                        CANCELAR
                    </button>
                </div>
                {success && (<Alertas mensaje={success} tipo="success"/>)} 
                {error && <Alertas mensaje={error} tipo="error"/>} 
            </form>
        </section>
    );    
};

export default EditarVuelos;