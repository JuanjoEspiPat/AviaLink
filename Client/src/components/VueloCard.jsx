import { useState, useEffect } from 'react';
import '../styles/VueloCard.css';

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
        <div className='square'>
            <div className='image-container-card' style={{ 
                width: '50%',
                position: 'relative', // Asegura que los elementos internos estén posicionados correctamente
                backgroundImage: `
                    url(/img/${vuelo.ciudadOrigen.replace(/ /g, '%20')}.png), 
                    url(/img/${vuelo.ciudadDestino.replace(/ /g, '%20')}.png)`,
                backgroundSize: '50% 100%, 50% 100%',
                backgroundPosition: 'left, right',
                backgroundRepeat: 'no-repeat',
                borderRadius: '10px',
                }}>
                <p className='roboto-bold content' style={{ color: 'var(--blanco)', marginBottom: '10px', marginTop: '0px', textAlign: 'left', marginLeft: '5%', padding: '10px' }}>
                    {"Vuelo " + vuelo.tipoVuelo}
                </p>
                <div className='content' style={{ display: 'flex', flexDirection: 'row', alignItems: 'center'}}>
                    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px'}}>
                        <p className='roboto-bold' style={{ color: 'var(--blanco)', fontSize: '14px', textAlign: 'left', marginLeft: '5%', paddingLeft: '10px', paddingBottom:'0px', marginBottom:'0px'}}>
                            {vuelo.hora.split(':').slice(0, 2).join(':')}
                        </p>
                        <p className='roboto-bold' style={{ color: 'var(--blanco)', fontSize: '14px', textAlign: 'left', marginLeft: '5%', paddingLeft: '10px', paddingTop:'0px', marginTop:'0px' }}>
                            {ciudades[vuelo.ciudadOrigen]}
                        </p>
                    </div>
                    <div style={{display:'flex', flexDirection:'column', width:'80%'}}>
                        <p style={{margin:'0px', color:'var(--blanco)', fontSize:'12px'}}>
                            {busqueda.tipoTrayecto}
                        </p>
                        <img src={rutaImage} alt='Ruta' style={{ width: '100%' }} />
                        <p style={{margin:'0px', color:'var(--blanco)', fontSize:'12px'}}>
                            {`${tiempoVuelo.split(':')[0]}h ${parseInt(tiempoVuelo.split(':')[1], 10)}m`}
                        </p>
                    </div>
                    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px'}}>
                        <p className='roboto-bold' style={{ color: 'var(--blanco)', fontSize: '14px', textAlign: 'left', marginLeft: '0%', paddingLeft: '10px', paddingBottom:'0px', marginBottom:'0px' }}>
                            {obtenerHoraLlegada()}
                        </p>
                        <p className='roboto-bold' style={{ color: 'var(--blanco)', fontSize: '14px', textAlign: 'left', marginLeft: '5%', paddingLeft: '10px', paddingTop:'0px', marginTop:'0px' }}>
                            {ciudades[vuelo.ciudadDestino]}
                        </p>
                    </div>
                </div>
            </div>
            <div style={{width:'30%'}}>
                <p className='roboto-bold' style={{ color: 'var(--blanco)', fontSize: '20px', textAlign: 'cecenter', marginTop: '45px', paddingBottom:'0px', marginBottom:'0px'  }}>
                    Precio
                </p>
                <div style={{display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center'}}>
                    <p className='roboto' style={{ color: 'var(--blanco)', fontSize: '20px', textAlign: 'center', marginTop: '0px', paddingBottom:'0px', marginBottom:'0px'  }}>
                        {handlePrice()}
                    </p>
                </div>
            </div>
            <div style={{width:'20%'}}>
                <button className='button-submit roboto-bold' style={{ color: 'var(--blanco)', fontSize: '20px', textAlign: 'center', marginTop: '15px', marginBottom:'0px', borderRadius:'5px', marginLeft:'20%'}}>
                    Reservar
                    <img src={clockImage} alt='Clock' style={{ width: '20px', marginLeft: '5px' }} />
                </button>
                <button className='button-submit roboto-bold' style={{ color: 'var(--blanco)', fontSize: '20px', textAlign: 'center', marginTop: '10px', marginBottom:'0px', borderRadius:'5px', marginLeft:'20%'}}>
                    Comprar
                    <img src={shopImage} alt='Shop' style={{ width: '20px', marginLeft: '5px' }} />
                </button>
            </div>
        </div>
    );
};

export default VueloCard;
