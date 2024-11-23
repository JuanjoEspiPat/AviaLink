import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom"; 
import { postDataWithToken } from "../services/Api";
import Alertas from "../components/Alertas";
import ciudadesJSON from '../lugaresVuelosNacionales.json';
import ciudadesIJSON from '../lugaresVuelosInternacionales.json';
import { fetchTiempoVuelo } from "../services/Api";
import { fetchCodigoVuelo } from "../services/Api";
import { UserContext } from "../context/UserContext";
import Grid from '@mui/material/Grid2';

import "../styles/Vuelos.css";

const CrearVuelos = () => {
    const [formData, setFormData] = useState({
        fecha: "",
        hora: "",
        ciudadOrigen: "",
        ciudadDestino: "",
        tipoVuelo: "",
        costoClaseEconomica: 0,
        costoPrimeraClase: 0,
        tiempoVuelo: ""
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

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [codigoVuelo, setCodigoVuelo] = useState("");
    const [tiempoVuelo, setTiempoVuelo] = useState("");
    const [ciudadesOrigen, setCiudadesOrigen] = useState([]);
    const [ciudadesDestino, setCiudadesDestino] = useState([]);
    const {token} = useContext(UserContext); 

    useEffect(() => {
        //Limpiar campos
        setFormData({
            fecha: "",
            hora: "",
            ciudadOrigen: "",
            ciudadDestino: "",
            tipoVuelo: "",
            costoClaseEconomica: 0,
            costoPrimeraClase: 0,
            tiempoVuelo: ""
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
        const getCiudades = () => {
            try {
                const data = ciudadesJSON.LugaresNacionales;
                const ciudades = data.map(departamento => departamento.capital);
    
                if (formData.tipoVuelo === "Nacional") {
                    setCiudadesOrigen(ciudades);
                    setCiudadesDestino(ciudades);
                } else if (formData.tipoVuelo === "Internacional") {
                    const data = ciudadesIJSON.vuelos_internacionales;
                    let nuevasCiudadesOrigen = data.origen.concat(data.destino);
                    let nuevasCiudadesDestino = data.destino.concat(data.origen);

                    // Filtrar las ciudades basándose en la selección actual de ciudadOrigen y ciudadDestino
                    if (formData.ciudadOrigen) {
                        if (data.origen.includes(formData.ciudadOrigen)) {
                            nuevasCiudadesDestino = data.destino;
                        } else if (data.destino.includes(formData.ciudadOrigen)) {
                            nuevasCiudadesDestino = data.origen;
                        }
                    }

                    if (formData.ciudadDestino) {
                        if (data.origen.includes(formData.ciudadDestino)) {
                            nuevasCiudadesOrigen = data.destino;
                        } else if (data.destino.includes(formData.ciudadDestino)) {
                            nuevasCiudadesOrigen = data.origen;
                        }
                    }

                    // Finalmente, actualizamos los estados solo una vez.
                    setCiudadesOrigen(nuevasCiudadesOrigen);
                    setCiudadesDestino(nuevasCiudadesDestino);
                }
            } catch (error) {
                console.error("Error al obtener las ciudades:", error);
            }
        };
        getCiudades();
    }, [formData.tipoVuelo, formData.ciudadOrigen, formData.ciudadDestino]);

    useEffect(() => {
        const fetchCodigoVueloData = async () => {
            try {
                const data = await fetchCodigoVuelo();
                setCodigoVuelo(data); // Suponiendo que el dato deseado es data.codigoVuelo
                setFormData((prev) => ({ ...prev, codigoVuelo: data.codigoVuelo })); // Almacena en formData si es necesario
            } catch (error) {
                console.error("Error al obtener el código de vuelo:", error);
            }
        };
        fetchCodigoVueloData();
    }, [success]);

    useEffect(() => {
        const fetchTiempoVueloData = async () => {
            try {
                // Define los valores de las ciudades de origen y destino
                const origen = formData.ciudadOrigen; 
                const destino = formData.ciudadDestino; 
                if (!origen || !destino) {
                    setTiempoVuelo("");
                    setFormData((prev) => ({ ...prev, tiempoVuelo: "" }) )
                    return
                };
                const data = await fetchTiempoVuelo(origen, destino);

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

        fetchTiempoVueloData();
    }, [ formData.ciudadOrigen, formData.ciudadDestino]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

        const error = validateFields(name, value);
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: error,
        }));
    };

    const handleDateTimeChange = (e) => {
        const { name, value } = e.target;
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

        // Validación de que ciudadOrigen y ciudadDestino no sean iguales
        if (
            name === "ciudadOrigen" && value === formData.ciudadDestino && value !== "" ||
            name === "ciudadDestino" && value === formData.ciudadOrigen && value !== ""
        ) {
            return "La ciudad de origen y destino no pueden ser iguales";
        }

        switch (name) {
            case "costoPrimeraClase":
                if (value <= 0 || isNaN(value)) {
                    error = "El costo debe ser mayor a 0";
                }
                if (!Number.isInteger(Number(value))){
                    error = "El costo debe ser un número entero";
                }
                if (value <= formData.costoClaseEconomica) {
                    error = "El costo de primera clase debe ser mayor a la clase económica";
                }
                break;
            case "costoClaseEconomica":
                if (value <= 0 || isNaN(value)) {
                    error = "El costo debe ser mayor a 0";
                }
                if (!Number.isInteger(Number(value))){
                    error = "El costo debe ser un número entero";
                }
                if (value >= formData.costoPrimeraClase) {
                    error = "El costo de clase económica debe ser menor a la primera clase";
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
            "costoPrimeraClase": formData.costoPrimeraClase,
            "tiempoVuelo": tiempoVuelo
        };

        try {
            const response = await postDataWithToken("/api/vuelos/", data, token); 
            setSuccess('Vuelo creado con éxito');
        } catch (error) {
            setSuccess("");
            if (error.response) {
                if (error.response.data.detail === "Tipo de vuelo no válido") {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Elija una opción de vuelo válida" }));
                } else if (error.response.data.detail === "El costo de clase económica debe ser menor a la primera clase"){
                    setErrors(prevErrors => ({ ...prevErrors, costoClaseEconomica: "El costo de clase económica debe ser menor a la primera clase"}));
                } else if (error.response.data.detail === "Ya existe un vuelo programado a la misma hora o dentro de los 30 minutos con el mismo origen y destino.") {
                    setErrors(prevErrors => ({ ...prevErrors, fechaHora: "Ya existe un vuelo programado a la misma hora o dentro de los 30 minutos con el mismo origen y destino." }));
                } else {
                    setError(error.response.data.detail || 'Error en la solicitud');
                }
            } else if (error.request) {
                setError('No se recibió respuesta del servidor');
            } else {
                console.log(error);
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
        <section>
            <form className='form-vuelo' onSubmit={handleSubmit}>
                <h1 className='title-vuelo'>CREAR VUELO</h1>
                <Grid container rowSpacing={1} columnSpacing={2}>
                    <Grid size={12}>
                        <label id="codigo_vuelo" className="roboto-bold label-vuelo" >Código de vuelo</label>
                        <input
                            id = "codigo_vuelo"
                            type="text"
                            name="codigoVuelo"
                            placeholder={codigoVuelo || "Cargando..."}
                            onChange={handleChange}
                            value={formData.codigoVuelo}
                            className="input-password control-vuelo"
                            readOnly
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label id="fecha" className="roboto-bold label-vuelo-hora">Fecha</label>
                        <input
                            id = "fecha"
                            type="date"
                            name="fecha"
                            onChange={handleDateTimeChange}
                            value={formData.fecha}
                            className="input-password"
                        />
                        <p className="roboto-bold error-message">{errors.fechaHora}</p>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label id="hora" className="roboto-bold label-vuelo-hora">Hora</label>
                        <input
                            id = "hora"
                            type="time"
                            name="hora"
                            onChange={handleDateTimeChange}
                            value={formData.hora} 
                            className="input-password"
                        />
                    </Grid>
                    
                    <Grid size={12}>
                        <label id="tipoVuelo" className="roboto-bold label-vuelo">Tipo Vuelo</label>
                        <select
                            id = "tipoVuelo"
                            name="tipoVuelo"
                            onChange={handleChange}
                            value={formData.tipoVuelo} 
                            className="select-vuelo"
                        >
                            <option value="">Seleccione un tipo</option>
                            <option value="Nacional">Nacional</option>
                            <option value="Internacional">Internacional</option>
                        </select>
                        <p className="roboto-bold error-message">{errors.tipoVuelo}</p>
                    </Grid>
                
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label id="ciudadOrigen" className="roboto-bold label-vuelo">Ciudad de origen</label>
                        <select
                            id="ciudadOrigen"
                            name="ciudadOrigen"
                            onChange={handleChange}
                            value={formData.ciudadOrigen}
                            className="select-vuelo"
                        >
                            <option value="">Seleccione una ciudad</option>
                            {ciudadesOrigen.map((ciudad, index) => (
                                <option key={index} value={ciudad}>
                                    {ciudad}
                                </option>
                            ))}
                        </select>
                        <p className="roboto-bold error-message">{errors.ciudadOrigen}</p>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label id="ciudadDestino" className="roboto-bold label-vuelo">Ciudad de destino</label>
                        <select
                            id = "ciudadDestino"
                            name="ciudadDestino"
                            onChange={handleChange}
                            value={formData.ciudadDestino}
                            className="select-vuelo"
                        >
                            <option value="">Seleccione una ciudad</option>
                            {ciudadesDestino.map((ciudad, index) => (
                                <option key={index} value={ciudad}>
                                    {ciudad}
                                </option>
                            ))}
                        </select>
                        <p className="roboto-bold error-message">{errors.ciudadDestino}</p>
                    </Grid>
                    <Grid size={12}>
                        <label id="tiempo_vuelo" className="roboto-bold label-vuelo"s>Tiempo de vuelo</label>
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
                    </Grid>
                    <Grid size={12}>
                        <label id="costoClaseEconomica" className="roboto-bold label-vuelo">Costo clase económica</label>
                        <input
                            id = "costoClaseEconomica"
                            type="text"
                            name="costoClaseEconomica"
                            onChange={handleChange}
                            value={formData.costoClaseEconomica}
                            className="input-password"
                            placeholder="Ingrese el costo de la clase económica"
                        />
                        <p className="roboto-bold error-message">{errors.costoClaseEconomica}</p>
                    </Grid>
                    <Grid size={12}>
                        <label id="costoPrimeraClase" className="roboto-bold label-vuelo">Costo primera clase</label>
                        <input
                            id = "costoPrimeraClase"
                            type="text"
                            name="costoPrimeraClase"
                            onChange={handleChange}
                            value={formData.costoPrimeraClase}
                            className="input-password"
                            placeholder="Ingrese el costo de la primera clase"
                        />
                        <p className="roboto-bold error-message">{errors.costoPrimeraClase}</p>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <button className="button-submit roboto-bold" type="submit">
                                CREAR VUELO
                        </button>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Link to="/gestion_vuelos" className="btn-cancel button-submit roboto-bold">CANCELAR</Link>
                    </Grid>
                </Grid>
                {success && (<Alertas mensaje={success} tipo="success"/>)} 
                {error && <Alertas mensaje={error} tipo="error"/>} 
            </form>
        </section>
    );    
};

export default CrearVuelos;
