import { useState, useEffect, useContext } from 'react';
import Grid from '@mui/material/Grid2';
import AbreviacionesJSON from '../AbreviacionesCiudades.json';
import ResponsiveFlightRoute from './ResponsiveFlightRoute';
import '../styles/VueloCardReservas.css';
import '../styles/PromoCard.css';
import CiudadesIJSON from '../lugaresVuelosInternacionales.json'
import { Link, useNavigate } from 'react-router-dom';
import { deleteDataWithToken, fetchData, getDataWithToken } from '../services/Api';
import { UserContext } from '../context/UserContext';
import Alertas from './Alertas';

const PromoCard = ({ vuelo, onSelect, isSelected }) => {
    const [tiempoVuelo, setTiempoVuelo] = useState("0:00");
    const ciudades = AbreviacionesJSON;
    const [numTiquetes, setNumTiquetes] = useState(0);

    const handleSelect = () => {
        onSelect(vuelo); 
    };

    const fetchTiempoVueloData = async () => {
        try {
            setTiempoVuelo(vuelo[0].tiempoVuelo);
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
        const indexDestino = CiudadesIJSON.vuelos_internacionales.destino.indexOf(vuelo[0].ciudadDestino);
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
        const precioBase = vuelo[1] === "ClaseEconomica" ? vuelo[0].costoClaseEconomica : vuelo[0].costoPrimeraClase;
        return (precioBase).toLocaleString('es-ES', { minimumFractionDigits: 0 });
    };

    const fetchTiquetesDisponibles = async () => {
        try {
            const url = `/api/tiquetes_promocion?idVuelo=${vuelo[0].id}&clase=${vuelo[1]}`;
            const response = await fetchData(url);
            setNumTiquetes(response);
        } catch (error) {
            console.error("Error al obtener los tiquetes disponibles:", error);
        }
    }

    useEffect(() => {
        fetchTiempoVueloData();
        fetchTiquetesDisponibles();
    }, [vuelo]);

    if (vuelo === null) {
        return null;
    } 

    return (
        <>  
            <Grid className={`square-reserva box ${isSelected ? 'selected' : ''}`} onClick={handleSelect} container rowSpacing={1} columnSpacing={1}>
                <Grid size={{ xs: 12, md: 12 }}>
                    <div className='image-container-card' style={{
                        backgroundImage: `
                            url(/img/${vuelo[0].ciudadOrigen.replace(/ /g, '%20')}.png),
                            url(/img/${vuelo[0].ciudadDestino.replace(/ /g, '%20')}.png)`
                        }}>
                        <p className='roboto-bold content vuelo-tipo text-white text-clase tipo-vuelo'>
                            {"Vuelo " + vuelo[0].tipoVuelo + " - " + (vuelo[1] === "ClaseEconomica" ? "Clase Económica" : "Primera Clase")}
                        </p>
                        <div className='content vuelo-info'>
                            <div className='vuelo-ciudad'>
                                <p className='roboto-bold vuelo-hora text-white'>
                                    {vuelo[0].hora.split(':').slice(0, 2).join(':')}
                                </p>
                                <p className='roboto-bold vuelo-codigo text-white'>
                                    {ciudades[vuelo[0].ciudadOrigen]}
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
                                    {obtenerLlegada(vuelo[0].hora, tiempoVuelo)}
                                </p>
                                <p className='roboto-bold vuelo-codigo text-white'>
                                    {ciudades[vuelo[0].ciudadDestino]}
                                </p>
                            </div>
                        </div>
                    </div>
                </Grid>
                <Grid size={{ xs: 12, md: 7 }}>
                    <div className='precios'>
                        <div className='precio-base'>
                            <p className='roboto-bold promo'>Promo</p>
                            <p className='roboto promo-cop'>COP</p>
                            <p className='roboto-bold precio'>{formatearPrecioUnitario()}</p>
                        </div>
                        <div className='precio-total'>
                            <p className='roboto-bold total'>{numTiquetes}</p>
                            <span className='roboto-bold total'>tiquetes</span>
                            <span className='roboto-bold total'>disponibles</span>
                        </div>
                    </div>
                </Grid>
            </Grid>
        </>
    );
};

export default PromoCard;