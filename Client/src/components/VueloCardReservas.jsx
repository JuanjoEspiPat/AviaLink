import { useState, useEffect } from 'react';
import Grid from '@mui/material/Grid2';
import AbreviacionesJSON from '../AbreviacionesCiudades.json';
import ResponsiveFlightRoute from './ResponsiveFlightRoute';
import '../styles/VueloCardReservas.css';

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

    // Calcula el tiempo restante de la reserva
    const calcularTiempoRestante = () => {
        const fechaCreacion = new Date(reserva.fecha_creacion);
        const fechaLimite = new Date(fechaCreacion.getTime() + 24 * 60 * 60 * 1000); // 24 horas después
        const ahora = new Date();
        
        const diferencia = fechaLimite - ahora;
        
        if (diferencia <= 0) return "Reserva expirada";

        const horas = Math.floor(diferencia / (1000 * 60 * 60));
        const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
        return `${horas}:${minutos.toString().padStart(2, '0')}`;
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

    const obtenerHoraLlegada = () => vuelo.horaVuelo;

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
        <Grid container rowSpacing={1} columnSpacing={1} className='square mb-4 border rounded-lg shadow-md bg-white'>
            <Grid item xs={12} md={6}>
                <div className='image-container-card' style={{
                    backgroundImage: `
                        url(/img/${vuelo.origen.replace(/ /g, '%20')}.png),
                        url(/img/${vuelo.destino.replace(/ /g, '%20')}.png)`
                }}>
                    <p className='roboto-bold content vuelo-tipo text-white'>
                        {"Vuelo " + vuelo.tipoVuelo + " - " + formatDate(vuelo.fechaVuelo)}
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
                            <p className='vuelo-duracion text-white'>
                                {tiempoVuelo}
                            </p>
                        </div>
                        <div className='vuelo-ciudad'>
                            <p className='roboto-bold vuelo-hora text-white'>
                                {obtenerHoraLlegada()}
                            </p>
                            <p className='roboto-bold vuelo-codigo text-white'>
                                {ciudades[vuelo.destino]}
                            </p>
                        </div>
                    </div>
                </div>
            </Grid>
            <Grid item xs={12} md={6} className='p-4 bg-white'>
                <div className='flex flex-col gap-2'>
                    <div className='flex justify-between items-center'>
                        <p className='text-lg font-bold text-gray-800'>Reserva #{reserva.id_reserva}</p>
                        <div className='text-sm'>
                            <p className='text-gray-500 mb-1'>Tiempo restante:</p>
                            <span className={`px-3 py-1 rounded-full ${tiempoRestante === 'Reserva expirada' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                {tiempoRestante === 'Reserva expirada' ? 'Expirada' : tiempoRestante}
                            </span>
                        </div>
                    </div>
                    <div className='bg-gray-50 p-4 rounded-lg mt-2'>
                        <p className='text-sm text-gray-600 mb-2'>Fecha de reserva: {formatearFechaCreacion(reserva.fecha_creacion)}</p>
                        <p className='text-sm text-gray-600 mb-2'>Tipo de vuelo: {vuelo.tipoVuelo}</p>
                        <p className='text-sm text-gray-600 mb-2'>Clase: {reserva.clase === "ClaseEconomica" ? "Económica" : "Primera Clase"}</p>
                        <p className='text-sm text-gray-600'>Estado: {vuelo.estado}</p>
                    </div>
                    <div className='bg-white border border-gray-200 p-4 rounded-lg mt-2'>
                        <div className='flex justify-between items-center mb-2'>
                            <p className='text-sm text-gray-600'>Precio por pasajero:</p>
                            <p className='font-semibold text-gray-800'>COP {formatearPrecioUnitario()}</p>
                        </div>
                        <div className='flex justify-between items-center mb-2'>
                            <p className='text-sm text-gray-600'>Cantidad de pasajeros:</p>
                            <p className='font-semibold text-gray-800'>{reserva.num_pasajeros}</p>
                        </div>
                        <div className='border-t pt-2 mt-2'>
                            <div className='flex justify-between items-center'>
                                <p className='text-sm font-bold text-gray-600'>Total:</p>
                                <p className='text-xl font-bold text-blue-600'>COP {formatearPrecioTotal()}</p>
                            </div>
                        </div>
                    </div>

                    {/* Botones con iconos */}
                    <div className="flex justify-between mt-4">
                        {/* Botón Editar */}
                        <button 
                            className="button-card-vuelos button-submit roboto-bold flex items-center"
                            onClick={() => {/* Lógica para editar */}}
                        >
                            Editar
                            <img src='/icons/calendar_clock.svg' alt='Editar' className='button-icon ml-1' />
                        </button>

                        {/* Botón Cancelar */}
                        <button 
                            className="button-card-vuelos button-submit roboto-bold flex items-center"
                            onClick={() => {/* Lógica para cancelar */}}
                        >
                            Cancelar
                            <img src='/icons/trash.svg' alt='Cancelar' className='button-icon ml-1' />
                        </button>

                        {/* Botón Adicional 1 */}
                        <button 
                            className="button-card-vuelos button-submit roboto-bold flex items-center"
                            onClick={() => {/* Lógica para otra acción */}}
                        >
                            Otra Acción
                            <img src='/icons/suitcase_white.svg' alt='Otra Acción' className='button-icon ml-1' />
                        </button>

                        {/* Botón Adicional 2 */}
                        <button 
                            className="button-card-vuelos button-submit roboto-bold flex items-center"
                            onClick={() => {/* Lógica para otra acción */}}
                        >
                            Más Opciones
                            <img src='/icons/edit.svg' alt='Más Opciones' className='button-icon ml-1' />
                        </button>

                    </div>

                </div>
            </Grid>
        </Grid>
    );
};

export default VueloCardReservas;