import Grid from '@mui/material/Grid2';
import '../styles/AgregarMaletas.css';
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { deleteData, fetchData, postData, putData } from '../services/Api';
import { Alert } from '@mui/material';
import Alertas from '../components/Alertas';

const AgregarMaletas = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { tiquetes, precioTotal,tipo } = location.state || {};
    const [precioBoleto] = useState(Number(precioTotal).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 }));
    const [precioMaletas, setPrecioMaletas] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [maletasExistentes, setMaletasExistentes] = useState({});
    const [alerta, setAlerta] = useState(null);
    const [pasajeros, setPasajeros] = useState({});
    const [precioTipo1, setPrecioTipo1] = useState(0);
    const [precioTipo2, setPrecioTipo2] = useState(0);
    
    const [maletasSeleccionadas, setMaletasSeleccionadas] = useState(
        tiquetes.map(tiquete => ({ 
            id_tiquete: tiquete.id,
            tipo1: 1,
            cantidad1: 1,
            tipo2: 2,
            cantidad2: 0
        }))
    );

    // Agregar un useEffect para cargar los precios
    useEffect(() => {
        const fetchPrecios = async () => {
            try {
                const [precio1, precio2] = await Promise.all([
                    fetchData(`/api/precio_maleta/1`),
                    fetchData(`/api/precio_maleta/2`)
                ]);
                setPrecioTipo1(precio1);
                setPrecioTipo2(precio2);
            } catch (error) {
                console.error('Error al cargar precios de maletas:', error);
                setError('Error al cargar precios de maletas');
            }
        };

        fetchPrecios();
    }, []); // Se ejecuta una sola vez al montar el componente

    useEffect(() => {
        const fetchMaletas = async () => {
            setIsLoading(true);
            try {
                const maletasPromises = tiquetes.map(tiquete => 
                    fetchData(`/api/maletas?id_tiquete=${tiquete.id}`)
                );

                // Obtener datos de pasajeros
                const pasajerosPromises = tiquetes.map(tiquete =>
                    fetchData(`/api/pasajero/${tiquete.id}`)
                );
                
                const [resultadosMaletas, resultadosPasajeros] = await Promise.all([
                    Promise.all(maletasPromises),
                    Promise.all(pasajerosPromises)
                ]);

                // Procesar datos de pasajeros
                const pasajerosTemp = {};
                resultadosPasajeros.forEach((pasajero, index) => {
                    pasajerosTemp[tiquetes[index].id] = pasajero;
                });
                setPasajeros(pasajerosTemp);

                let precioTotalMaletas = 0;
                const maletasExistentesTemp = {};
                const maletasActualizadas = [...maletasSeleccionadas];

                resultadosMaletas.forEach((resultado, index) => {
                    if (resultado && resultado.length > 0) {
                        const tiqueteId = tiquetes[index].id;
                        const maletas = resultado;
                        maletasExistentesTemp[tiqueteId] = true;

                        // Contar maletas por tipo
                        const cantidadTipo1 = maletas.filter(m => m.tipo === 1).length;
                        const cantidadTipo2 = maletas.filter(m => m.tipo === 2).length;
                        
                        // Actualizar el estado de maletas seleccionadas
                        const maletaIndex = maletasActualizadas.findIndex(m => m.id_tiquete === tiqueteId);
                        if (maletaIndex !== -1) {
                            maletasActualizadas[maletaIndex] = {
                                ...maletasActualizadas[maletaIndex],
                                cantidad1: cantidadTipo1,
                                cantidad2: cantidadTipo2
                            };
                            // Actualizar precio total
                            precioTotalMaletas += (cantidadTipo1 * precioTipo1);
                            precioTotalMaletas += (cantidadTipo2 * precioTipo2);
                        }
                    }
                });

                setMaletasExistentes(maletasExistentesTemp);
                setMaletasSeleccionadas(maletasActualizadas);
                setPrecioMaletas(precioTotalMaletas);
            } catch (error) {
                console.error('Error al cargar maletas:', error);
                setError('Error al cargar las maletas existentes');
            } finally {
                setIsLoading(false);
            }
        };

        fetchMaletas();
    }, [tiquetes]);

    const handleMaletaChange = (tiqueteId, tipo, cantidad) => {
        setMaletasSeleccionadas(prev => prev.map(maleta => {
            if (maleta.id_tiquete === tiqueteId) {
                if (tipo === 1) {
                    // Para maletas de mano (tipo 1)
                    const adjustedQuantity = parseInt(cantidad);
                    setPrecioMaletas(prev => prev - (maleta.cantidad1 * precioTipo1));
                    setPrecioMaletas(prev => prev + (adjustedQuantity * precioTipo1));
                    return { ...maleta, cantidad1: adjustedQuantity };
                } else {
                    // Para maletas de bodega (tipo 2)
                    setPrecioMaletas(prev => prev - (maleta.cantidad2 * precioTipo2));
                    setPrecioMaletas(prev => prev + (parseInt(cantidad) * precioTipo2));
                    return { ...maleta, cantidad2: parseInt(cantidad) };
                }
            }
            return maleta;
        }));
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        try {
            const updatePromises = maletasSeleccionadas.map(async maleta => {
                const payload = {
                    tipo1: maleta.tipo1,
                    cantidad1: maleta.cantidad1,
                    tipo2: maleta.tipo2,
                    cantidad2: maleta.cantidad2,
                    id_tiquete: maleta.id_tiquete
                };

                if (payload.cantidad1 === 0){
                    payload.cantidad1 = 1;
                }
                console.log(maletasExistentes[maleta.id_tiquete]);
                if (maletasExistentes[maleta.id_tiquete]) {
                    await deleteData(`/api/eliminar_maleta?id_tiquete=${maleta.id_tiquete}`);
                    return await postData('/api/agregar_maleta', payload);
                } else {
                    return await postData('/api/agregar_maleta', payload);
                }
            });

            await Promise.all(updatePromises);
            setAlerta('Maletas actualizadas correctamente');
            
        } catch (error) {
            console.error('Error al actualizar maletas:', error);
            setError('Hubo un error al actualizar las maletas');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section className='section-agregar-maletas'>
            <h1 className="title">Agregar equipaje adicional</h1>
            {error && <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>}
            {
                tiquetes.map((tiquete, index) => { 
                    const pasajero = pasajeros[tiquete.id] || {};
                    return (
                    <Grid container rowSpacing={1} columnSpacing={1} key={tiquete.id} className="tiquete">
                        <Grid size={12} className="tiquete-titulo">
                            <img src="/icons/user_black.svg" alt="pasajero" />
                            <h3 className='roboto-bold'>Pasajero {index + 1} - Tiquete: {tiquete.id}</h3>
                        </Grid>
                        <Grid size={12} className="tiquete-contenido">
                            <p className='roboto-medium tiquete-dni'>DNI: {pasajero.numeroDocumento}</p>
                            <p className='roboto-medium tiquete-nombre'>Nombre completo: {pasajero.nombre} {pasajero.apellido}</p>
                            <div className="maletas">
                                <div className="maleta roboto-bold">
                                    <label htmlFor={`maleta1-${tiquete.id}`}>Equipaje de Mano</label>
                                    <select 
                                        id={`maleta1-${tiquete.id}`} 
                                        className="maleta-select"
                                        value={maletasSeleccionadas.find(m => m.id_tiquete === tiquete.id)?.cantidad1 || 1} 
                                        onChange={(e) => handleMaletaChange(tiquete.id, 1, e.target.value)} 
                                    >
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                    </select>
                                </div>
                                <div className="maleta roboto-bold">
                                    <label htmlFor={`maleta2-${tiquete.id}`}>Equipaje de Bodega</label>
                                    <select 
                                        id={`maleta2-${tiquete.id}`} 
                                        className="maleta-select2"
                                        value={maletasSeleccionadas.find(m => m.id_tiquete === tiquete.id)?.cantidad2 || 0}
                                        onChange={(e) => handleMaletaChange(tiquete.id, 2, e.target.value)}
                                    >
                                        <option value="0">0</option>
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                    </select>
                                </div>
                            </div>
                        </Grid>
                    </Grid>
                    );
                })
            }
            <div className="precio-maletas">
                <div className="precio">
                    <h3>Total de la compra: </h3>
                    <div className="precio-container">
                        <p className='precio-tipo'>COP</p>
                        <p className='precio-valor'>
                            {precioBoleto} + {Number(precioMaletas).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                        </p>
                    </div>
                </div>
                <button 
                    className="button-submit roboto-bold" 
                    onClick={handleSubmit}
                    disabled={isLoading}
                >
                    {isLoading ? 'PROCESANDO...' : 'ACEPTAR'}
                </button>
            </div>
            {alerta && <Alertas mensaje={alerta} redirige={true} link={tipo === 'Reserva' ? '/reservas' : '/carrito'}/>}
        </section>
    );
}

export default AgregarMaletas;