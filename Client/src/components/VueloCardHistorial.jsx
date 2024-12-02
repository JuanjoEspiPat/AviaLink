import { useState, useEffect, useContext } from 'react';
import Grid from '@mui/material/Grid2';
import AbreviacionesJSON from '../AbreviacionesCiudades.json';
import ResponsiveFlightRoute from './ResponsiveFlightRoute';
import '../styles/VueloCardReservas.css';
import '../styles/VueloCardHistorial.css';
import CiudadesIJSON from '../lugaresVuelosInternacionales.json'
import { Link, useNavigate } from 'react-router-dom';
import { deleteDataWithToken, getDataWithToken } from '../services/Api';
import { UserContext } from '../context/UserContext';
import Alertas from './Alertas';

const VueloCardHistorial = ({ tiquete, tipo}) => {
    const [tiempoVuelo, setTiempoVuelo] = useState("0:00");
    const [tiempoRestante, setTiempoRestante] = useState("");
    const ciudades = AbreviacionesJSON;
    const navigate = useNavigate();
    const { token } = useContext(UserContext);
    const [alertaEliminar, setAlertaEliminar] = useState(null);
    const [tiquetes, setTiquetes] = useState([]);
    const [vuelo, setVuelo] = useState(null);
    const [alerta, setAlerta] = useState(false);
    const [success, setSuccess] = useState("");

    const mostrarAlerta = (mensaje, accion) => {
        setAlertaEliminar({
            mensaje,
            accion,
        });
    };

    const cancelarCompra = async () => {
        try {
            const response = await deleteDataWithToken(`/api/cancelar_compra/${tiquete.vuelo_id}/${tiquete.clase}`, token);
            setSuccess(response.detail || "Cancelación exitosa.");
            setAlertaEliminar(null);
            setAlerta(true);
        } catch (error) {
            console.error("Error al cancelar el vuelo:", error);
            setAlertaEliminar(null);
            setAlerta(true);
        }
    };

    const fetchTiempoVueloData = async () => {
        try {
            setTiempoVuelo(vuelo.tiempoVuelo);
        } catch (error) {
            console.error("Error al obtener el tiempo de vuelo:", error);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const [year, month, day] = dateString.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('es-ES', {
            month: 'short', day: 'numeric', year: 'numeric'
        }).replace(/(\d{1,2}) (\w{3}) (\d{4})/, (match, day, month, year) => {
            return `${month.charAt(0).toUpperCase() + month.slice(1)} ${day}, ${year}`;
        });
    };

    const obtenerLlegada = (horaVuelo, tiempoVuelo) => {
        const indexDestino = CiudadesIJSON.vuelos_internacionales.destino.indexOf(vuelo.ciudadDestino);
        const utcDestino = indexDestino !== -1 
            ? parseInt(CiudadesIJSON.vuelos_internacionales.utc[indexDestino], 10) 
            : 0;

        const [hours, minutes] = horaVuelo.split(':').map(Number);
        const fechaSalida = new Date();
        fechaSalida.setHours(hours, minutes, 0, 0);
    
        let horasAdicionales = 0;
        let minutosAdicionales = 0;
    
        const partes = tiempoVuelo.split(' ');
        partes.forEach(parte => {
            if (parte.includes('h')) {
                horasAdicionales = parseInt(parte);
            } else if (parte.includes('min')) {
                minutosAdicionales = parseInt(parte);
            }
        });
    
        const fechaLlegada = new Date(fechaSalida);
        fechaLlegada.setHours(
            fechaLlegada.getHours() + horasAdicionales + utcDestino,
            fechaLlegada.getMinutes() + minutosAdicionales
        );
    
        const horaLlegada = fechaLlegada.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    
        return horaLlegada;
    };

    const formatearPrecioUnitario = () => {
        const precioBase = tiquete.clase === "ClaseEconomica" ? vuelo.costoClaseEconomica : vuelo.costoPrimeraClase;
        return (precioBase).toLocaleString('es-ES', { minimumFractionDigits: 0 });
    };

    const formatearFechaCreacion = (fechaCreacion) => {
        const fecha = new Date(fechaCreacion);
        return fecha.toLocaleDateString('es-ES', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    const ObtenerVuelo = async () => {
        try {
            const response = await getDataWithToken(`/api/vuelo/${tiquete.vuelo_id}`, token);
            setVuelo(response.vuelo);
        } catch (error) {
            console.error("Error al obtener el vuelo:", error);
        }
    };

    useEffect(() => {
        fetchTiempoVueloData();
        if (vuelo === null) {
            ObtenerVuelo();
        }
    }, [vuelo]);

    if (vuelo === null) {
        return null;
    } 

    return (
        <>
            <Grid className='square-reserva' container rowSpacing={1} columnSpacing={1}>
                <Grid size={{ xs: 12, md: 5 }}>
                    <div className='image-container-card' style={{
                        backgroundImage: `
                            url(/img/${vuelo.ciudadOrigen.replace(/ /g, '%20')}.png),
                            url(/img/${vuelo.ciudadDestino.replace(/ /g, '%20')}.png)`
                        }}>
                        <p className='roboto-bold content vuelo-tipo text-white text-clase'>
                            {"Vuelo " + vuelo.tipoVuelo + " - " + tiquete.clase}
                        </p>
                        <div className='content vuelo-info'>
                            <div className='vuelo-ciudad'>
                                <p className='roboto-bold vuelo-hora text-white'>
                                    {vuelo.hora.split(':').slice(0, 2).join(':')}
                                </p>
                                <p className='roboto-bold vuelo-codigo text-white'>
                                    {ciudades[vuelo.ciudadOrigen]}
                                </p>
                            </div>
                            <div className='vuelo-ruta'>
                                <ResponsiveFlightRoute />
                                <p className='vuelo-duracion-reserva'>
                                    {tiempoVuelo}
                                </p>
                            </div>
                            <div className='vuelo-ciudad'>
                                <p className='roboto-bold vuelo-hora text-white'>
                                    {obtenerLlegada(vuelo.hora, tiempoVuelo)}
                                </p>
                                <p className='roboto-bold vuelo-codigo text-white'>
                                    {ciudades[vuelo.ciudadDestino]}
                                </p>
                            </div>
                        </div>
                    </div>
                </Grid>
                <Grid size={{ xs: 12, md: 7 }}className='flex-titulos'>
                    <div className='flex-precio'>
                        <p className='roboto-bold precio-titulo'>Precio</p>
                        <div className='precio-valor'>
                            <p className="precio-tipo">
                                COP
                            </p>
                            <p className='precio-result precio-valor-reserva'>
                                {formatearPrecioUnitario()}
                            </p>
                        </div>
                    </div>
                    <div className='flex-pasajeros'>
                        <p className='roboto-bold precio-titulo'>Cantidad</p>
                        <p className='roboto-bold precio-result precio-valor-reserva'>{tiquete.cantidad}</p>
                    </div>
                    <div className='flex-total'>
                        <p className='roboto-bold precio-titulo'>Precio total</p>
                        <div className='precio-valor'>
                            <p className="precio-tipo">
                                COP
                            </p>
                            <p className='precio-result precio-valor-reserva'>
                                {tiquete.precio.toLocaleString('es-ES', { minimumFractionDigits: 0 })}
                            </p>
                        </div>
                    </div>
                    {tipo && (
                        <button 
                            className='button-card-vuelos button-submit roboto-bold button-cancelar' 
                            onClick={() => {
                                mostrarAlerta("¿Está seguro que desea cancelar el vuelo?", cancelarCompra);
                            }}
                        >
                            Cancelar
                        </button>
                    )}
                </Grid>
            </Grid>
            {alertaEliminar && (
                <Alertas 
                    mensaje={alertaEliminar.mensaje} 
                    onConfirm={alertaEliminar.accion} 
                    onCancel={() => setAlertaEliminar(null)} 
                />
            )}
            {success && (
                <Alertas 
                    mensaje={success || "Cancelación exitosa."} 
                    tipo="success"
                    redirige={true} link="/"
                />
            )}
        </>
    );
};

export default VueloCardHistorial;