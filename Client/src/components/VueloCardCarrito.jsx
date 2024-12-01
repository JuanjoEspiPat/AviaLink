import { useState, useEffect, useContext } from 'react';
import '../styles/VueloCard.css';
import Grid from '@mui/material/Grid2';
import AbreviacionesJSON from '../AbreviacionesCiudades.json';
import CiudadesIJSON from '../lugaresVuelosInternacionales.json'
import ResponsiveFlightRoute from './ResponsiveFlightRoute';
import { useNavigate } from 'react-router-dom';
import { deleteDataWithToken, getDataWithToken } from '../services/Api';
import { UserContext } from '../context/UserContext';
import { ThemeProvider } from '@emotion/react';
import { createTheme } from '@mui/material';
import Alertas from './Alertas';

const VueloCardCompra = ({ vuelo, clase, cantidad, precioTotal, total, onEliminar, onComplete}) => {
    console.log("Total: ", total);
    const navigate = useNavigate();
    const { token } = useContext(UserContext);
    const suitcaseImage = '/icons/suitcase_white.svg'
    const deleteImage = '/icons/trash.svg';
    const [tiempoVuelo, setTiempoVuelo] = useState("0:00");
    const ciudades = AbreviacionesJSON;
    const [tiquetes, setTiquetes] = useState([]);
    const [informacionCompeta, setInformacionCompleta] = useState(false);
    const [maletasCompleta, setMaletasCompleta] = useState(false);
    const [permitirMaletas, setPermitirMaletas] = useState(false);
    const [precioTotal2, setPrecioTotal2] = useState(0);

    const estadoInformacion = async () => {
        try {
            const response = await getDataWithToken(`/api/verificar_informacion_completa?id_vuelo=${vuelo.id}&clase=${clase}`, token);
            setInformacionCompleta(response);
        } catch (error) {
            console.error("Error al verificar la información completa:", error);
        }
    };

    const estadoMaletas = async () => {
        try {
            const response = await getDataWithToken(`/api/verificar_maletas?id_vuelo=${vuelo.id}&clase=${clase}`, token);
            setMaletasCompleta(response);
        } catch (error) {
            console.error("Error al verificar las maletas:", error);
        }
    };

    const obtenerTiquetes = async () => {
        try {
            const response = await getDataWithToken(`/api/tiquetes_vuelo?id_vuelo=${vuelo.id}`, token);
            setTiquetes(response);
        } catch (error) {
            throw new Error("Error al obtener los tiquetes del usuario:", error);
        }
    };

    const agregarMaletas = () => {
        if (informacionCompeta == true) {
            //Filtar los tiquetes que corresponden al vuelo y clase
            const tiquetesFiltrados = tiquetes.filter(tiquete => tiquete.vuelo_id === vuelo.id && tiquete.clase === clase);
            navigate('/agregar_maletas', {
                state: {
                    tiquetes: tiquetesFiltrados,
                    precioTotal: precioTotal, 
                }
            });
        }
    };

    const completarInformacion = () => {
        navigate('/completar_informacion', {
            state: {
                id: vuelo.id,
                clase: clase,
                cantidad: cantidad,
                tipo: 'carrito'
            }
        });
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
        obtenerTiquetes();
        estadoInformacion();
        estadoMaletas();
        setPrecioTotal2(precioTotal);
    }, [vuelo.ciudadOrigen, vuelo.ciudadDestino]);

    useEffect(() => {
        if (informacionCompeta == true) {
            setPermitirMaletas(true);
        }
    }, [informacionCompeta]);

    useEffect(() => {
        if (maletasCompleta == true) {
            setPermitirMaletas(false); 
        }
    }, [maletasCompleta]);

    const handlePrice = () => {
        if (clase === 'ClaseEconomica' ) {
            const precio = vuelo.costoClaseEconomica;
            return `${Number(precio).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
        } else {
            const precio = vuelo.costoPrimeraClase;
            return `${Number(precio).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
        }
    };

    return (
        <ThemeProvider
        theme={createTheme({
            breakpoints: {
            values: {
                desktop: 1280,
                laptop: 1024,
                tablet: 820,
                mobile: 0,
            },
            },
        })}
        >
            <Grid className='section-vuelo-card-carrito' container rowSpacing={1} columnSpacing={1}>
                <Grid size={{  desktop: 5, laptop: 5, tablet: 6, mobile: 12}}>
                    <div className='image-container-card' style={{ 
                        backgroundImage: `
                            url(/img/${vuelo.ciudadOrigen.replace(/ /g, '%20')}.png),
                            url(/img/${vuelo.ciudadDestino.replace(/ /g, '%20')}.png)`,
                        }}>
                        <p className='roboto-bold content vuelo-tipo'>
                            {clase === 'ClaseEconomica' ? (
                                "Vuelo " + vuelo.tipoVuelo + " - " + formatDate(vuelo.fecha) + " - Clase Económica"
                            ): (
                                "Vuelo " + vuelo.tipoVuelo + " - " + formatDate(vuelo.fecha) + " - Primera Clase"
                            )}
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
                                <p className='vuelo-duracion' style={{textAlign:'center'}}>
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
                <Grid size={{ desktop: 1.5, laptop: 3, tablet: 2.5, mobile: 6}} className='contenido-card-carrito' style={{marginTop: '10px'}}>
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
                <Grid size={{ desktop: 1, laptop: 1, tablet: 1, mobile: 6}} className='contenido-card-carrito' style={{marginTop: '10px'}}>
                    <p className='roboto-bold precio-titulo'>
                        Cantidad
                    </p>
                    <p className='roboto precio-monto'>
                        {cantidad}
                    </p>
                </Grid>
                <Grid size={{ desktop: 1.5, laptop: 3, tablet: 2.5, mobile: 12}} className='contenido-card-carrito' style={{marginTop: '10px'}}>
                    <p className='roboto-bold precio-titulo'>
                        Precio Total
                    </p>
                    <div className='precio-valor'>
                        <p className="precio-tipo">
                            COP
                        </p>
                        <p className='roboto precio-monto'>
                            {Number(total).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                        </p>
                    </div>
                </Grid>
                <Grid size={{ desktop: 3, laptop: 5, tablet: 6, mobile:12   }} offset={{desktop: 0, laptop:3.5, tablet: 2.5}}className='vuelo-reserva'>
                    <button className={`${informacionCompeta ? 'button-disable-carrito' : ''} button-card-vuelos-carrito button-submit roboto-bold `} onClick={() => completarInformacion()} disabled={informacionCompeta}>
                        Completar información
                    </button>
                    <button style={{maxWidth:'50px'}} className={`${permitirMaletas ? '' : 'button-disable-carrito'} button-card-vuelos-reserva button-submit roboto-bold`} onClick={() => agregarMaletas()}>
                        <img src={suitcaseImage} alt='Maleta' className='button-icon-reserva' />
                    </button>
                    <button style={{maxWidth:'50px'}} className='button-card-vuelos-reserva button-submit roboto-bold' onClick={() => onEliminar()}>
                        <img src={deleteImage} alt='Eliminar' className='button-icon-reserva' />
                    </button>
                </Grid>
            </Grid>
        </ThemeProvider>
    );
};

export default VueloCardCompra;