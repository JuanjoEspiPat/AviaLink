import { useState, useEffect } from 'react';
import '../styles/VueloCard.css';
import Grid from '@mui/material/Grid2';

const VueloCard = ({ vuelo, busqueda }) => {
    const rutaImage = '/icons/Ruta.png';
    const shopImage = '/icons/shop.svg';
    const clockImage = '/icons/calendar_clock.svg';

    const [tiempoVuelo, setTiempoVuelo] = useState("0:00");
    const ciudades = {
        "Leticia": "LET",
        "Medellín": "MED",
        "Arauca": "ARA",
        "Barranquilla": "BAR",
        "Cartagena de Indias": "CAR",
        "Tunja": "TUN",
        "Manizales": "MAN",
        "Florencia": "FLO",
        "Yopal": "YOP",
        "Popayán": "POP",
        "Valledupar": "VAL",
        "Quibdó": "QUI",
        "Montería": "MON",
        "Bogotá": "BOG",
        "Puerto Inírida": "PIN",
        "San José del Guaviare": "SJG",
        "Neiva": "NEI",
        "Riohacha": "RIO",
        "Santa Marta": "SMT",
        "Villavicencio": "VIL",
        "Pasto": "PAS",
        "Cúcuta": "CUC",
        "Mocoa": "MOC",
        "Armenia": "ARM",
        "Pereira": "PEI",
        "San Andrés": "SAN",
        "Bucaramanga": "BUC",
        "Sincelejo": "SIN",
        "Ibagué": "IBA",
        "Cali": "CAL",
        "Mitú": "MIT",
        "Puerto Carreño": "PCR",
        "Madrid": "MAD",
        "Londres": "LON",
        "New York": "NYC",
        "Buenos Aires": "BAI",
        "Miami": "MIA"
    }
    

    const fetchTiempoVuelo = async (origen, destino) => {
        try {
            const url = `http://localhost:8000/api/tiempo-vuelo?origen=${encodeURIComponent(origen)}&destino=${encodeURIComponent(destino)}`;
            const response = await fetch(url);
            const data = await response.json();
            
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
        // Ajusta las horas para que estén en el rango 0-23
        const horas = Math.floor(minutosTotales / 60) % 24;
        const minutos = minutosTotales % 60;
    
        // Asegura que las horas y minutos tengan siempre dos dígitos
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
        fetchTiempoVuelo(vuelo.ciudadOrigen, vuelo.ciudadDestino);
    }, [vuelo.ciudadOrigen, vuelo.ciudadDestino]);

    const handlePrice = () => {
        if (busqueda.numPasajeros === null) {
            busqueda.numPasajeros = 1;
        }
        if (busqueda.tipoPrecio === "Clase económica") {
            const precio = vuelo.costoClaseEconomica * busqueda.numPasajeros;
            return `${Number(precio).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} COP`;
        } else {
            const precio = vuelo.costoPrimeraClase * busqueda.numPasajeros;
            return `${Number(precio).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} COP`;
        }
    };
    
    return (
        <Grid className='square' container rowSpacing={1} columnSpacing={1}>
            <Grid size={{ xs: 8, md: 6 }}>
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
                            <img src={rutaImage} alt='Ruta' className='ruta-imagen' />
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
            <Grid size={{ xs: 3.9, md: 3 }} className='vuelo-precio'>
                <p className='roboto-bold precio-titulo'>
                    Precio
                </p>
                <div className='precio-valor'>
                    <p className='roboto precio-monto'>
                        {handlePrice()}
                    </p>
                </div>
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
                <button className='button-card-vuelos button-submit roboto-bold'>
                    Reservar
                    <img src={clockImage} alt='Clock' className='button-icon' />
                </button>
                <button className='button-card-vuelos button-submit roboto-bold'>
                    Comprar
                    <img src={shopImage} alt='Shop' className='button-icon' />
                </button>
            </Grid>
        </Grid>
    );
};

export default VueloCard;
