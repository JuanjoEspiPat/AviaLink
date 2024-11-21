import { useState, useEffect } from 'react';
import '../styles/VueloCard.css';
import Grid from '@mui/material/Grid2';
import AbreviacionesJSON from '../AbreviacionesCiudades.json';
import CiudadesIJSON from '../lugaresVuelosInternacionales.json'
import ResponsiveFlightRoute from './ResponsiveFlightRoute';
import { useNavigate } from 'react-router-dom';

const VueloCardReservas = ({ reserva }) => {
    const shopImage = '/icons/shop.svg';
    const suitcaseImage = '/icons/suitcase_white.svg'
    const editImage = '/icons/edit.svg';
    const deleteImage = '/icons/trash.svg';
    const vuelo = reserva.vuelo
    const [tiempoVuelo, setTiempoVuelo] = useState("0:00");
    const ciudades = AbreviacionesJSON;
    
    const comprarReserva = () => {

    };

    const editarReserva = () =>{
        navigate('/editar_reservas', {
            state: {
                idReserva: reserva.id, // Suponiendo que 'reserva' tiene un ID
                cantidadPasajeros: reserva.cantidadPasajeros, // Suponiendo que 'reserva' tiene esta propiedad
                pasajerosData: reserva.pasajerosData // Suponiendo que 'reserva' tiene los datos de los pasajeros
            }
        });
    };

    const agregarMaletas = () => {

    };

    const eliminarReserva = () => {

    }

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

    const handlePrice = () => {
        const tipoPrecio = 'Clase económica';
        // const tipoPrecio = reserva.clase;
        const numPasajeros = 2;
        // const numPasajeros = reserva.numPasajeros;
        if (tipoPrecio === "Clase económica") {
            const precio = vuelo.costoClaseEconomica * numPasajeros;
            return `${Number(precio).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
        } else {
            const precio = vuelo.costoPrimeraClase * numPasajeros;
            return `${Number(precio).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
        }
    };
    
    return (
        <Grid className='section-reserva' container rowSpacing={1} columnSpacing={1}>
            <Grid size={{ xs: 12, md: 5 }}>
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
            <Grid size={{ xs: 12, md: 1.5 }} className='vuelo-precio'>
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
            <Grid size={{ xs: 6, md: 1 }} className='vuelo-precio'>
                <p className='roboto-bold precio-titulo'>
                    Cantidad
                </p>
                <p className='roboto precio-monto'>
                    {1}
                </p>
            </Grid>
            <Grid size={{ xs: 6, md: 1.5 }} className='vuelo-precio'>
                <p className='roboto-bold precio-titulo'>
                    Precio Total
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
            <Grid size={{ xs: 6, md: 3 }} className='vuelo-reserva'>
                <button className='button-card-vuelos-reserva button-submit roboto-bold' onClick={() => comprarReserva("Comprar")}>
                    <p>Comprar</p>
                    <img src={shopImage} alt='Carrito' className='button-icon-reserva' />
                </button>
                
                <button className='button-card-vuelos-reserva button-submit roboto-bold' onClick={() => agregarMaletas()}>
                    <img src={suitcaseImage} alt='Maleta' className='button-icon-reserva' />
                </button>

                <button className='button-card-vuelos-reserva button-submit roboto-bold' onClick={() => editarReserva()}>
                    <img src={editImage} alt='Editar' className='button-icon-reserva' />
                </button>

                <button className='button-card-vuelos-reserva button-submit roboto-bold' onClick={() => eliminarReserva()}>
                    <img src={deleteImage} alt='Eliminar' className='button-icon-reserva' />
                </button>
            </Grid>
        </Grid>
    );
};

export default VueloCardReservas;