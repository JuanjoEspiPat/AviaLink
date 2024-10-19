import { useState, useEffect } from 'react';
import '../styles/VueloCard.css';
import Grid from '@mui/material/Grid2';
import AbreviacionesJSON from '../AbreviacionesCiudades.json';
import { fetchTiempoVuelo } from "../services/Api";
import ResponsiveFlightRoute from './ResponsiveFlightRoute';

const VueloCard = ({ vuelo, busqueda, onSeleccionarTiquete }) => {
    const rutaImage = '/icons/Ruta.png';
    const shopImage = '/icons/shop.svg';
    const clockImage = '/icons/calendar_clock.svg';

    const [tiempoVuelo, setTiempoVuelo] = useState("0:00");
    const ciudades = AbreviacionesJSON;
    
    const handleSeleccionarTiquete = (operacion) => {
        onSeleccionarTiquete(vuelo, operacion);
    };

    const fetchTiempoVueloData = async (origen, destino) => {
        try {
            if (!origen || !destino) return;
            const data = await fetchTiempoVuelo(origen, destino);
            
            const convertirAHorasYMinutos = (tiempoEnHoras) => {
                const horas = Math.floor(tiempoEnHoras);
                const minutos = Math.round((tiempoEnHoras - horas) * 60);
                return `${horas}:${minutos.toString().padStart(2, '0')}`;
            };
            setTiempoVuelo(convertirAHorasYMinutos(data.tiempo_vuelo_horas));
        } catch (error) {
            console.error("Error al obtener el tiempo de vuelo:", error);
        }
    };

    // Convierte la hora de vuelo en minutos para facilitar la suma
    const convertirHoraAMinutos = (hora) => {
        const [horas, minutos] = hora.split(':').map(Number);
        return horas * 60 + minutos;
    };

    // Convierte minutos a formato "hh:mm"
    const convertirMinutosAHora = (minutosTotales) => {
        const horas = Math.floor(minutosTotales / 60) % 24;
        const minutos = minutosTotales % 60;
    
        const horasFormateadas = horas.toString().padStart(2, '0');
        const minutosFormateados = minutos.toString().padStart(2, '0');
        
        return `${horasFormateadas}:${minutosFormateados}`;
    };

    // Sumar tiempo de vuelo a la hora de salida
    const obtenerHoraLlegada = () => {
        const tiempoVueloMinutos = convertirHoraAMinutos(tiempoVuelo);
        const horaSalidaMinutos = convertirHoraAMinutos(vuelo.hora.split(':').slice(0, 2).join(':'));
        const horaLlegadaMinutos = horaSalidaMinutos + tiempoVueloMinutos;
        return convertirMinutosAHora(horaLlegadaMinutos);
    };

    useEffect(() => {
        fetchTiempoVueloData(vuelo.ciudadOrigen, vuelo.ciudadDestino);
    }, [vuelo.ciudadOrigen, vuelo.ciudadDestino]);

    const handlePrice = () => {
        if (busqueda.numPasajeros === null) {
            busqueda.numPasajeros = 1;
        }
        if (busqueda.tipoTrayecto === "Ida y vuelta") {
            if (busqueda.tipoPrecio === "Clase económica") {
                const precio = vuelo.precio * busqueda.numPasajeros;
                return `${Number(precio).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
            } else {
                const precio = vuelo.precio * busqueda.numPasajeros;
                return `${Number(precio).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
            }
        }else{
            if (busqueda.tipoPrecio === "Clase económica") {
                const precio = vuelo.costoClaseEconomica * busqueda.numPasajeros;
                return `${Number(precio).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
            } else {
                const precio = vuelo.costoPrimeraClase * busqueda.numPasajeros;
                return `${Number(precio).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
            }
        }
    };
    
    return (
        <Grid className='square' container rowSpacing={1} columnSpacing={1}>
            <Grid size={{ xs: 12, md: 6 }}>
                <div className='image-container-card' style={{ 
                    backgroundImage: `
                        url(/img/${vuelo.ciudadOrigen.replace(/ /g, '%20')}.png),
                        url(/img/${vuelo.ciudadDestino.replace(/ /g, '%20')}.png)`,
                    }}>
                    <p className='roboto-bold content vuelo-tipo'>
                        {"Vuelo " + vuelo.tipoVuelo}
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
                            <p className='vuelo-trayecto'>
                                {busqueda.tipoTrayecto}
                            </p>
                            <ResponsiveFlightRoute/>
                            <p className='vuelo-duracion'>
                                {`${tiempoVuelo.split(':')[0]}h ${parseInt(tiempoVuelo.split(':')[1], 10)}m`}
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
            <Grid size={{ xs: 6, md: 3 }} className='vuelo-precio'>
                <p className='roboto-bold precio-titulo'>
                    Precio
                </p>
                <div className='precio-valor'>
                    <p className="precio-tipo">
                        COP
                    </p>
                    <p className='roboto precio-monto'>
                        {handlePrice()}
                    </p>
                </div>
            </Grid>
            <Grid size={{ xs: 6, md: 3 }} className='vuelo-precio'>
                <button className='button-card-vuelos button-submit roboto-bold' onClick={() => handleSeleccionarTiquete("Reservar")} >
                    Reservar
                    <img src={clockImage} alt='Clock' className='button-icon' />
                </button>
                <button className='button-card-vuelos button-submit roboto-bold' onClick={() => handleSeleccionarTiquete("Comprar")}>
                    Comprar
                    <img src={shopImage} alt='Shop' className='button-icon' />
                </button>
            </Grid>
        </Grid>
    );
};

export default VueloCard;