import { useState, useEffect, useContext } from 'react';
import Grid from '@mui/material/Grid2';
import AbreviacionesJSON from '../AbreviacionesCiudades.json';
import ResponsiveFlightRoute from './ResponsiveFlightRoute';
import '../styles/VueloCardReservas.css';
import CiudadesIJSON from '../lugaresVuelosInternacionales.json'
import { Link, useNavigate } from 'react-router-dom';
import { deleteDataWithToken, getDataWithToken, postDataWithToken } from '../services/Api';
import { deleteDataWithToken, getDataWithToken, postDataWithToken } from '../services/Api';
import { UserContext } from '../context/UserContext';
import Alertas from './Alertas';

const VueloCardReservas = ({ reserva, onEliminar }) => {
    const [tiempoVuelo, setTiempoVuelo] = useState("0:00");
    const [tiempoRestante, setTiempoRestante] = useState("");
    const ciudades = AbreviacionesJSON;
    const vuelo = reserva.vuelo;
    const navigate = useNavigate();
    const { token } = useContext(UserContext);
    const [alertaEliminar, setAlertaEliminar] = useState(null);
    const [tiquetes, setTiquetes] = useState([]);

    const fetchTiempoVueloData = async () => {
        try {
            setTiempoVuelo(vuelo.tiempoVuelo);
        } catch (error) {
            console.error("Error al obtener el tiempo de vuelo:", error);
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

    const agregarCarrito = async () => {
        try {
            const response = await postDataWithToken(`/api/pasar_a_carrito?id_vuelo=${vuelo.id}&clase=${reserva.clase}`,token, token);
            console.log("Vuelo agregado al carrito:", response);
            navigate('/carrito');
        } catch (error) {
            console.error("Error al agregar el vuelo al carrito:", error);
        }
    };

    const handleNavigateEditar = (id_reserva, clase, id_vuelo, cant_pasajeros) => {
        navigate('/editar_reservas', { state: { id_reserva, clase, id_vuelo, cant_pasajeros } });
    };

    const agregarMaletas = () => {
        const precioBase = reserva.clase === "ClaseEconomica" ? vuelo.costoClaseEconomica : vuelo.costoPrimeraClase;
        const precioTotal = precioBase * reserva.num_pasajeros;

        //Filtar los tiquetes que corresponden al vuelo y clase
        const tiquetesFiltrados = tiquetes.filter(tiquete => tiquete.vuelo_id === vuelo.id && tiquete.clase === reserva.clase && tiquete.estado === "Reservado");
        
        navigate('/agregar_maletas', {
            state: {
                tiquetes: tiquetesFiltrados,
                precioTotal: precioTotal, 
                tipo: "Reserva"
            }
        });
    };

    const [isLoading, setIsLoading] = useState(false);
    
    const pasarACarrito = async () => {
        if (isLoading) return; // Prevent double-clicks
        
        setIsLoading(true);
        try {
            const data = {
                "idVuelo": vuelo.id,
                "clase": reserva.clase
            };

            const response = await postDataWithToken("/api/pasar_a_carrito", data, token);
            setAlertaEliminar("Vuelo agregado al carrito");

            //Recargar la página
            navigate('/carrito');
        } catch (error) {
            console.error("Error al pasar a carrito:", error);
            setAlertaEliminar("Error al agregar vuelo al carrito");
        } finally {
            setIsLoading(false);
        }
    };

    // Calcula el tiempo restante de la reserva
    const calcularTiempoRestante = () => {
        const fechaCreacion = new Date(reserva.fecha_creacion);
        const indexDestino = CiudadesIJSON.vuelos_internacionales.destino.indexOf(vuelo.ciudadDestino);
        const utcDestino = indexDestino !== -1 
            ? parseInt(CiudadesIJSON.vuelos_internacionales.utc[indexDestino], 10) 
            : 0;
        
        const fechaLimite = new Date(fechaCreacion.getTime() + (24 * 60 * 60 * 1000));
        const ahora = new Date();
    
        const diferencia = fechaLimite - ahora - (utcDestino * 60 * 60 * 1000);
        
        if (diferencia <= 0) return "Reserva expirada";
    
        const horasTotal = Math.floor(diferencia / (1000 * 60 * 60));
        const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
    
        const horasFormateadas = horasTotal.toString();
        const minutosFormateados = minutos.toString().padStart(2, '0');
    
        return `${horasFormateadas}:${minutosFormateados}`;
    };

    useEffect(() => {
        const timer = setInterval(() => {
            setTiempoRestante(calcularTiempoRestante());
        }, 1000);

        setTiempoRestante(calcularTiempoRestante());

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

    const formatearPrecioTotal = () => {
        const precioBase = reserva.clase === "ClaseEconomica" ? vuelo.costoClaseEconomica : vuelo.costoPrimeraClase;
        const precioTotal = precioBase * reserva.num_pasajeros;
        return precioTotal.toLocaleString('es-ES', { minimumFractionDigits: 0 });
    };

    const formatearPrecioUnitario = () => {
        const precioBase = reserva.clase === "ClaseEconomica" ? vuelo.costoClaseEconomica : vuelo.costoPrimeraClase;
        return (precioBase).toLocaleString('es-ES', { minimumFractionDigits: 0 });
    };

    const formatearFechaCreacion = (fechaCreacion) => {
        const fecha = new Date(fechaCreacion);
        return fecha.toLocaleDateString('es-ES', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    useEffect(() => {
        fetchTiempoVueloData();
        obtenerTiquetes();
    }, [vuelo.origen, vuelo.destino]);

    return (
        <>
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
                <Grid size={{ xs: 6, md: 4.5 }}className='flex-titulos'>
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
                </Grid>
                <Grid size={{ xs: 6, md: 3.5 }} className='btns-reserva'> 
                    <button 
                        className="button-card-vuelos button-submit roboto-bold flex items-center comprar-text"
                        onClick={() => {
                            pasarACarrito();
                        }}
                        disabled={isLoading}
                    >
                        {isLoading ? 'AGREGANDO...' : 'COMPRAR'}
                        <img src='/icons/shop.svg' alt='Otra Acción' className='ml-1' />
                    </button>
                    <button 
                        className="button-card-vuelos button-submit roboto-bold flex items-center"
                        onClick={() => agregarMaletas()}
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
                        onClick={() => onEliminar()}
                    >
                        <img src='/icons/trash.svg' alt='Cancelar' className='button-icon-reserva1 ml-1' />
                    </button>  
                </Grid>
            </Grid>
            {alertaEliminar && <Alertas mensaje={alertaEliminar} redirige={false}/>}
        </>
    );
};

export default VueloCardReservas;