import { useState, useEffect } from 'react';
import '../styles/VueloCard.css';
import Grid from '@mui/material/Grid2';
import AbreviacionesJSON from '../AbreviacionesCiudades.json';
import CiudadesIJSON from '../lugaresVuelosInternacionales.json'
import ResponsiveFlightRoute from './ResponsiveFlightRoute';

const VueloCardCheckIn = ({ vuelo, onCheckIn, disponible }) => {
    const checkImage = '/icons/check_in.svg';

    const [tiempoVuelo, setTiempoVuelo] = useState("0:00");
    const ciudades = AbreviacionesJSON;
    
    const handleCheckIn = () => {
        onCheckIn();
    };

    const fetchTiempoVueloData = async (origen, destino) => {
        try {
            if (!origen || !destino) return;
            const data = vuelo.tiempoVuelo;
            
            setTiempoVuelo(data);
        } catch (error) {
            console.error("Error al obtener el tiempo de vuelo:", error);
        }
    };

    // Convierte el tiempo de vuelo a minutos (por ejemplo, "55min", "8h 55min")
    const convertirTiempoVueloAMinutos = (tiempoVuelo) => {
        let minutosTotales = 0;
        const horasMatch = tiempoVuelo.match(/(\d+)h/);
        const minutosMatch = tiempoVuelo.match(/(\d+)min/);

        if (horasMatch) {
            minutosTotales += parseInt(horasMatch[1], 10) * 60;
        }

        if (minutosMatch) {
            minutosTotales += parseInt(minutosMatch[1], 10);
        }

        return minutosTotales;
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const [year, month, day] = dateString.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        const options = { month: 'short', day: 'numeric', year: 'numeric' };
        return date.toLocaleDateString('es-ES', options)
        .replace(/(\d{1,2}) (\w{3}) (\d{4})/, (match, day, month, year) => {
            return `${month.charAt(0).toUpperCase() + month.slice(1)} ${day}, ${year}`;
        });
    };

    // Convierte la hora de vuelo en minutos para facilitar la suma
    const convertirHoraAMinutos = (hora) => {
        const [horas, minutos] = hora.split(':').map(Number);
        return horas * 60 + minutos;
    };

    // Convierte minutos a formato "hh:mm"
    const convertirMinutosAHora = (minutosTotales) => {
        const indexDestino = CiudadesIJSON.vuelos_internacionales.destino.indexOf(vuelo.ciudadDestino);
        const utcDestino = indexDestino !== -1 
            ? parseInt(CiudadesIJSON.vuelos_internacionales.utc[indexDestino], 10) 
            : 0; // Valor por defecto si no se encuentra el índice
            
        const horas = (Math.floor(minutosTotales / 60) + utcDestino) % 24;
        const minutos = minutosTotales % 60;

        const horasFormateadas = horas.toString().padStart(2, '0');
        const minutosFormateados = minutos.toString().padStart(2, '0');

        return `${horasFormateadas}:${minutosFormateados}`;
    };

    // Sumar tiempo de vuelo a la hora de salida
    const obtenerHoraLlegada = () => {
        const tiempoVueloMinutos = convertirTiempoVueloAMinutos(tiempoVuelo);
        const horaSalidaMinutos = convertirHoraAMinutos(vuelo.hora.split(':').slice(0, 2).join(':'));
        const horaLlegadaMinutos = horaSalidaMinutos + tiempoVueloMinutos;
        return convertirMinutosAHora(horaLlegadaMinutos);
    };


    useEffect(() => {
        fetchTiempoVueloData(vuelo.ciudadOrigen, vuelo.ciudadDestino);
    }, [vuelo.ciudadOrigen, vuelo.ciudadDestino]);
    
    return (
        <Grid className='square' container rowSpacing={1} columnSpacing={1}>
            <Grid size={{ xs: 12, md: 8 }}>
                <div className='image-container-card' style={{ 
                    backgroundImage: `
                        url(/img/${vuelo.ciudadOrigen.replace(/ /g, '%20')}.png),
                        url(/img/${vuelo.ciudadDestino.replace(/ /g, '%20')}.png)`,
                    }}>
                    <p className='roboto-bold content vuelo-tipo'>
                        {"Vuelo " + vuelo.tipoVuelo + " - " + formatDate(vuelo.fecha)}
                    </p>
                    <div className='content vuelo-info'>
                        <div className='vuelo-ciudad'>
                            <p className='roboto-bold vuelo-hora'>
                                {vuelo.hora.split(':').slice(0, 2).join(':')}
                            </p>
                            <p className='roboto-bold vuelo-codigo'>
                                {ciudades[vuelo.ciudadOrigen]}
                            </p>
                        </div>
                        <div className='vuelo-ruta'>
                            <ResponsiveFlightRoute/>
                            <p className='vuelo-duracion'>
                                {tiempoVuelo}
                            </p>
                        </div>
                        <div className='vuelo-ciudad'>
                            <p className='roboto-bold vuelo-hora'>
                                {obtenerHoraLlegada()}
                            </p>
                            <p className='roboto-bold vuelo-codigo'>
                                {ciudades[vuelo.ciudadDestino]}
                            </p>
                        </div>
                    </div>
                </div>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }} className='vuelo-precio'>
                <button 
                    className={`${!disponible ? 'button-disable-carrito' : ''} button-card-vuelos button-submit roboto-bold  `}
                    onClick={() => handleCheckIn()} 
                    disabled={!disponible}
                >
                    Check-in
                    <img src={checkImage} alt='Clock' className='button-icon' />
                </button>
            </Grid>
        </Grid>
    );
};

export default VueloCardCheckIn;