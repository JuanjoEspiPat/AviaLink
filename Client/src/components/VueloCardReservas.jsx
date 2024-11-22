import { useState, useEffect } from 'react';
import Grid from '@mui/material/Grid2';
import AbreviacionesJSON from '../AbreviacionesCiudades.json';
import ResponsiveFlightRoute from './ResponsiveFlightRoute';
import '../styles/VueloCardReservas.css';
import CiudadesIJSON from '../lugaresVuelosInternacionales.json'
import { Link, useNavigate } from 'react-router-dom';

const VueloCardReservas = ({ reserva }) => {
    const [tiempoVuelo, setTiempoVuelo] = useState("0:00");
    const [tiempoRestante, setTiempoRestante] = useState("");
    const ciudades = AbreviacionesJSON;
    const vuelo = reserva.vuelo;

    const fetchTiempoVueloData = async () => {
        try {
            setTiempoVuelo(vuelo.tiempoVuelo);
        } catch (error) {
            console.error("Error al obtener el tiempo de vuelo:", error);
        }
    };

    const navigate = useNavigate();
    const handleNavigateEditar = (id_reserva, clase, id_vuelo, cant_pasajeros) => {
        navigate('/editar_reservas', { state: { id_reserva, clase, id_vuelo, cant_pasajeros } });
    };

    // Calcula el tiempo restante de la reserva
    const calcularTiempoRestante = () => {
        const fechaCreacion = new Date(reserva.fecha_creacion);
        // Obtener el UTC del destino
        const indexDestino = CiudadesIJSON.vuelos_internacionales.destino.indexOf(vuelo.ciudadDestino);
        const utcDestino = indexDestino !== -1 
            ? parseInt(CiudadesIJSON.vuelos_internacionales.utc[indexDestino], 10) 
            : 0;
        
        // Ajustar la fecha límite considerando UTC
        const fechaLimite = new Date(fechaCreacion.getTime() + (24 * 60 * 60 * 1000));
        const ahora = new Date();
    
        // Ajustar la diferencia considerando UTC
        const diferencia = fechaLimite - ahora - (utcDestino * 60 * 60 * 1000);
        
        if (diferencia <= 0) return "Reserva expirada";
    
        // Calcular horas y minutos de manera más precisa
        const horasTotal = Math.floor(diferencia / (1000 * 60 * 60));
        const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
    
        // Formatear la salida para mostrar siempre en formato "HH:MM"
        const horasFormateadas = horasTotal.toString();
        const minutosFormateados = minutos.toString().padStart(2, '0');
    
        return `${horasFormateadas}:${minutosFormateados}`;
    };

    // Actualiza el tiempo restante cada segundo
    useEffect(() => {
        const timer = setInterval(() => {
            setTiempoRestante(calcularTiempoRestante());
        }, 1000); // Actualizar cada segundo

        setTiempoRestante(calcularTiempoRestante()); // Primera actualización

        return () => clearInterval(timer);
    }, [reserva.fecha_creacion]);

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

    // Función modificada para calcular hora de llegada con UTC
    const obtenerLlegada = (horaVuelo, tiempoVuelo) => {
        // Obtener el UTC del destino
        const indexDestino = CiudadesIJSON.vuelos_internacionales.destino.indexOf(vuelo.ciudadDestino);
        const utcDestino = indexDestino !== -1 
            ? parseInt(CiudadesIJSON.vuelos_internacionales.utc[indexDestino], 10) 
            : 0;

        // Convertir la hora de vuelo a objeto Date
        const [hours, minutes] = horaVuelo.split(':').map(Number);
        const fechaSalida = new Date();
        fechaSalida.setHours(hours, minutes, 0, 0);
    
        // Procesar el tiempo de vuelo
        let horasAdicionales = 0;
        let minutosAdicionales = 0;
    
        // Separar horas y minutos del tiempo de vuelo
        const partes = tiempoVuelo.split(' ');
        partes.forEach(parte => {
        if (parte.includes('h')) {
            horasAdicionales = parseInt(parte);
        } else if (parte.includes('min')) {
            minutosAdicionales = parseInt(parte);
        }
        });
    
        // Calcular la hora de llegada ajustando UTC
        const fechaLlegada = new Date(fechaSalida);
        fechaLlegada.setHours(
        fechaLlegada.getHours() + horasAdicionales + utcDestino,
        fechaLlegada.getMinutes() + minutosAdicionales
        );
    
        // Formatear la hora de llegada
        const horaLlegada = fechaLlegada.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
        });
    
        return horaLlegada;
    };
        

    const formatearPrecioTotal = () => {
        const precioBase = reserva.clase === "ClaseEconomica" ? vuelo.costoClaseEconomica : vuelo.costoPrimeraClase;
        const factor = vuelo.tipoVuelo === "Internacional" ? 1.5 : 1;
        const precioTotal = precioBase * factor * reserva.num_pasajeros;
        return precioTotal.toLocaleString('es-ES', { minimumFractionDigits: 0 });
    };

    const formatearPrecioUnitario = () => {
        const precioBase = reserva.clase === "ClaseEconomica" ? vuelo.costoClaseEconomica : vuelo.costoPrimeraClase;
        const factor = vuelo.tipoVuelo === "Internacional" ? 1.5 : 1;
        return (precioBase * factor).toLocaleString('es-ES', { minimumFractionDigits: 0 });
    };

    const formatearFechaCreacion = (fechaCreacion) => {
        const fecha = new Date(fechaCreacion);
        return fecha.toLocaleDateString('es-ES', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    useEffect(() => {
        fetchTiempoVueloData();
    }, [vuelo.origen, vuelo.destino]);

    return (
        <Grid className='square-reserva' container rowSpacing={1} columnSpacing={1}>
            <Grid size={{ xs: 12, md: 4 }}>
                <div className='image-container-card' style={{
                    backgroundImage: `
                        url(/img/${vuelo.origen.replace(/ /g, '%20')}.png),
                        url(/img/${vuelo.destino.replace(/ /g, '%20')}.png)`
                    }}>
                    <p className='roboto-bold content vuelo-tipo text-white text-clase'>
                        {"Vuelo " + vuelo.tipoVuelo + " - " + reserva.clase}
                    </p>
                    <div className='content vuelo-info'>
                        <div className='vuelo-ciudad'>
                            <p className='roboto-bold vuelo-hora text-white'>
                                {vuelo.horaVuelo.split(':').slice(0, 2).join(':')}
                            </p>
                            <p className='roboto-bold vuelo-codigo text-white'>
                                {ciudades[vuelo.origen]}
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
                                {obtenerLlegada(vuelo.horaVuelo, tiempoVuelo)}
                            </p>
                            <p className='roboto-bold vuelo-codigo text-white'>
                                {ciudades[vuelo.destino]}
                            </p>
                        </div>
                    </div>
                </div>
            </Grid>
            <Grid size={{ xs: 6, md: 4.5 }}>
                <div className='flex-titulos'>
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
                        <p className='roboto-bold precio-result precio-valor-reserva'>{reserva.num_pasajeros}</p>
                    </div>
                    <div className='flex-total'>
                        <p className='roboto-bold precio-titulo'>Precio total</p>
                        <div className='precio-valor'>
                            <p className="precio-tipo">
                                COP
                            </p>
                            <p className='precio-result precio-valor-reserva'>
                                {formatearPrecioTotal()}
                            </p>
                        </div>
                    </div>
                </div>
            </Grid>
            <Grid size = {{ xs: 6, md: 3.5 }} className='btns-reserva'> 
                <button 
                    className="button-card-vuelos button-submit roboto-bold flex items-center comprar-text"
                    onClick={() => {
                    }}
                >
                    COMPRAR
                    <img src='/icons/shop.svg' alt='Otra Acción' className='ml-1' />
                </button>
                <button 
                    className="button-card-vuelos button-submit roboto-bold flex items-center"
                    onClick={() => {/* Lógica para otra acción */}}
                >
                    <img src='/icons/suitcase_white.svg' alt='Más Opciones' className='button-icon-reserva ml-1 ' />
                </button>
                <button 
                    className="button-card-vuelos button-submit roboto-bold flex items-center"
                    onClick={() => { 
                        handleNavigateEditar(reserva.id_reserva, reserva.clase, vuelo.id, reserva.num_pasajeros);
                    }}
                >
                    <img src='/icons/edit.svg' alt='Más Opciones' className='button-icon-reserva1 ml-1' />
                </button>
                <button 
                    className="button-card-vuelos button-submit roboto-bold flex items-center"
                    onClick={() => {/* Lógica para cancelar */}}
                >
                    <img src='/icons/trash.svg' alt='Cancelar' className='button-icon-reserva1 ml-1' />
                </button>  
            </Grid>
        </Grid>
    );
};

export default VueloCardReservas;