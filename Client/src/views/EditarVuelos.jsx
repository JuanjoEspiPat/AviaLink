import { useContext, useState, useEffect } from "react";
import { UserContext } from "../context/UserContext";
import { Link } from "react-router-dom"; 
import { putDataWithToken } from "../services/Api";
import Alertas from "../components/Alertas";
import ciudadesJSON from '../lugaresVuelosNacionales.json';
import ciudadesIJSON from '../lugaresVuelosInternacionales.json';
import { getVuelo } from "../services/Api";
import { fetchTiempoVuelo } from "../services/Api";
import Grid from '@mui/material/Grid2';
import "../styles/Vuelos.css";

const EditarVuelos = () => {

    const id = new URLSearchParams(location.search).get('id');
    
    const [edit, setEdit] = useState(true);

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
        costoClaseEconomica: "",
        costoPrimeraClase: "",
        fechaHora: ""
    });

    const [mensajeError, setMensajeError] = useState({});
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [codigoVuelo, setCodigoVuelo] = useState("");
    const [ciudadesOrigen, setCiudadesOrigen] = useState([]);
    const [ciudadesDestino, setCiudadesDestino] = useState([]);
    const [tiempoVuelo, setTiempoVuelo] = useState("");
    const {token, updateUserData} = useContext(UserContext); 
    const [ciudadesReiniciadas, setCiudadesReiniciadas] = useState(false);


    useEffect(() => {
        const getVueloData = async () => {
            try {
                const response = await getVuelo(id);
                setFormData({
                    fecha: response.vuelo.fecha,
                    hora: response.vuelo.hora,
                    ciudadOrigen: response.vuelo.ciudadOrigen,
                    ciudadDestino: response.vuelo.ciudadDestino,
                    costoClaseEconomica: response.vuelo.costoClaseEconomica,
                    costoPrimeraClase: response.vuelo.costoPrimeraClase,
                    tipoVuelo: response.vuelo.tipoVuelo,
                    tiempoVuelo: response.vuelo.tiempoVuelo,
                    tiquetesVendidos: response.tiquetesVendidos

                });
                setTiempoVuelo(response.vuelo.tiempoVuelo);

            } catch (error) {
                console.log("Error al obtener los datos del vuelo:", error);
                setError("Error al obtener los datos del vuelo");
                setEdit(false);
            }
        }
        getVueloData();

        setErrors({
            fecha: "",
            hora: "",
            ciudadOrigen: "",
            ciudadDestino: "",
            costoClaseEconomica: "",
            costoPrimeraClase: "",
            fechaHora: ""
        });
    }, [success]);

    useEffect(() => {
        if (formData.tiquetesVendidos > 0) {
            setEdit(false);
        } else {
            setEdit(true);
        }
    }, [formData.tiquetesVendidos]);
    

    useEffect(() => {
        const getCiudades = () => {
            try {
                const data = ciudadesJSON.LugaresNacionales;
                const ciudades = data.map(departamento => departamento.capital);
    
                if (formData.tipoVuelo === "Nacional") {
                    setCiudadesOrigen(ciudades);
                    setCiudadesDestino(ciudades);
                    setCiudadesReiniciadas(false);
                } else if (formData.tipoVuelo === "Internacional") {
                    if (!ciudadesReiniciadas) {
                        setFormData(prev => ({
                            ...prev,
                            ciudadOrigen: "",
                            ciudadDestino: ""
                        }));
                        setCiudadesReiniciadas(true); // Marcar que se ha hecho el reinicio
                    }
                    
                    const data = ciudadesIJSON.vuelos_internacionales;
                    let nuevasCiudadesOrigen = data.origen.concat(data.destino);
                    let nuevasCiudadesDestino = data.destino.concat(data.origen);

                    // Filtrar las ciudades basándose en la selección actual de ciudadOrigen y ciudadDestino
                    if (data.origen.includes(formData.ciudadOrigen)) {
                        nuevasCiudadesDestino = data.destino;
                    } else if (data.destino.includes(formData.ciudadOrigen)) {
                        nuevasCiudadesDestino = data.origen;
                    }

                    if (data.origen.includes(formData.ciudadDestino)) {
                        nuevasCiudadesOrigen = data.destino;
                    } else if (data.destino.includes(formData.ciudadDestino)) {
                        nuevasCiudadesOrigen = data.origen;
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
        const fetchTiempoVueloData = async () => {
            try {
                console.log("Obteniendo tiempo de vuelo...");
                // Define los valores de las ciudades de origen y destino
                const origen = formData.ciudadOrigen; 
                const destino = formData.ciudadDestino; 
                if (!origen || !destino) {
                    console.log("Obteniendo tiempo de vuelo...");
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


    useEffect(() => {
        setCodigoVuelo(id); // Suponiendo que el dato deseado es data.codigoVuelo
        setFormData((prev) => ({ ...prev, id: id })); // Almacena en formData si es necesario
    }, [success]);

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
                if (!Number.isInteger(Number(value))){
                    error = "El costo debe ser un número entero";
                }
                break;
            case "costoClaseEconomica":
                if (value <= 0 || isNaN(value)) {
                    error = "El costo debe ser mayor a 0";
                }
                if (!Number.isInteger(Number(value))){
                    error = "El costo debe ser un número entero";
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
                } else if (value === formData.ciudadDestino) {
                    error = "La ciudad de origen no puede ser igual a la ciudad de destino";
                }
                break;
            case "ciudadDestino":
                if (!value) {
                    error = "La ciudad de destino es requerida";
                } else if (value === formData.ciudadOrigen) {
                    error = "La ciudad de destino no puede ser igual a la ciudad de origen";
                }
                break;
            default:
                break;
        }
        return error;
    };


    const submitRegistration = async () => {
        const data = {
            "id": id,
            "fecha": formData.fecha,
            "hora": formData.hora,
            "ciudadOrigen": formData.ciudadOrigen,
            "ciudadDestino": formData.ciudadDestino,
            "costoClaseEconomica": formData.costoClaseEconomica,
            "costoPrimeraClase": formData.costoPrimeraClase,
            "tiempoVuelo": tiempoVuelo
        };

        try {
            const response = await putDataWithToken("/api/editar_vuelo", data, token); 
            setSuccess('Vuelo editado con éxito');
        } catch (error) {
            setSuccess("");
            if (error.response) {
                if (error.response.data.detail === "Tipo de vuelo no válido") {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Elija una opción de vuelo válida" }));
                } else if (error.response.data.detail === "Error inesperado: 400: No se ha realizado ningún cambio") {
                    setError("No se ha realizado ningún cambio");
                } else {
                    setError(error.response.data.detail);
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
        <section>
            <form className='form-vuelo' onSubmit={handleSubmit}>
                <h1 className='title-vuelo'>EDITAR VUELO</h1>
                <Grid container rowSpacing={1} columnSpacing={2}>
                    <Grid style={{display:'flex', flexDirection:'column'}} size={12}>
                        <label id="codigo_vuelo" className="roboto-bold label-vuelo" style={{marginBottom:'10px'}} >Código de vuelo: {codigoVuelo} </label>
                        <label id="codigo_vuelo" className="roboto-bold label-vuelo" >Tiquetes vendidos: {formData.tiquetesVendidos} </label>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label id="fecha" className="roboto-bold label-vuelo-hora">Fecha</label>
                        <input
                            id = "fecha"
                            type="date"
                            name="fecha"
                            disabled={!edit}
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
                            disabled={!edit}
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
                            disabled={!edit}
                        >
                            <option value={formData.tipoVuelo}>{formData.tipoVuelo}</option>
                            {formData.tipoVuelo === "Nacional" ? <option value="Internacional">Internacional</option> : <option value="Nacional">Nacional</option>}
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
                            disabled={!edit}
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
                            disabled={!edit}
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
                        <button className="button-submit row roboto-bold" type="submit">
                                EDITAR VUELO
                        </button>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                            <Link to="/gestion_vuelos" className="btn-cancel button-submit roboto-bold">CANCELAR</Link>
                    </Grid>
                </Grid>
                {success && (<Alertas mensaje={success} tipo="success" redirige={true} link="/gestion_vuelos" />)} 
                {error && <Alertas mensaje={error} tipo="error"/>} 
            </form>
        </section>
    );    
};

export default EditarVuelos;
