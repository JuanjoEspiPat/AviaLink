import React, { useState, useEffect } from "react";
import { Link, Navigate, useLocation } from 'react-router-dom';
import VueloCard from "../components/VueloCard";
import Grid from '@mui/material/Grid2';
import SeleccionarTiquetes from "../components/SeleccionarTiquetes";
import '../styles/Vuelos.css';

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

const SeleccionarVuelos = () => {
    const location = useLocation();
    const { data, busqueda } = location.state || {};
    
    const [busqueda1, setBusqueda1] = useState("");
    const [busqueda2, setBusqueda2] = useState("");

    const [mostrarSeleccionarTiquetes, setMostrarSeleccionarTiquetes] = useState(false);
    const [vueloSeleccionado, setVueloSeleccionado] = useState(null);
    const [operacionSeleccionada, setOperacionSeleccionada] = useState("");

    const handleSeleccionarTiquete = (vuelo, operacion) => {
        setVueloSeleccionado(vuelo);
        setOperacionSeleccionada(operacion);
        setMostrarSeleccionarTiquetes(true);
    };

    const handleCloseSeleccionarTiquetes = () => {
        setMostrarSeleccionarTiquetes(false);
        setVueloSeleccionado(null);
        setOperacionSeleccionada("");
    };

    const renderBusquedaInfo = () => {
        if (!busqueda) return null;

        const { ciudadOrigen, ciudadDestino, fechaIda, fechaVuelta } = busqueda;
        let mensaje = 'Salida de ';

        mensaje += ciudadOrigen || "cualquier ciudad";
        mensaje += ' a ';
        mensaje += ciudadDestino || "cualquier ciudad";

        if (fechaIda) {
            mensaje += ` - Ida: ${formatDate(fechaIda)}`;
        }
        if (fechaVuelta) {
            mensaje += ` - Vuelta: ${formatDate(fechaVuelta)}`;
        }

        return (
            <Grid className="div-seleccionar-vuelos" container rowSpacing={1} columnSpacing={1}>
                <Grid size={{ xs: 12, md: 4 }} order={{ xs: 1, md: 2 }}>
                    <Link to='/' className="button-seleccionar-vuelos button-submit roboto-bold">
                        Volver a buscar
                    </Link>
                </Grid>
                <Grid size={{ xs: 12, md: 8 }} order={{ xs: 2, md: 1 }}>
                    <p className='roboto-bold p-seleccionar-vuelos'>{mensaje}</p>
                </Grid>
            </Grid>
        );
    };
    
    useEffect(() => {
        const fetchData = async () => {
            if (busqueda && (busqueda.tipoPrecio === null || !busqueda.tipoPrecio)) { // Si no se ha seleccionado un tipo de precio
                try {
                    setBusqueda1({ ...busqueda, tipoPrecio: "Clase económica" });
                    setBusqueda2({ ...busqueda, tipoPrecio: "Primera Clase" });
                } catch (error) {
                    console.error('Error fetching flight data:', error);
                }
            } else {
                setBusqueda1(busqueda);
                setBusqueda2(busqueda);
            }
        };
    
        fetchData();
    }, [busqueda]);

    
    const [navegar, setNavegar] = useState(false);
    const manejarRegresar = () => {
        setNavegar(true);
    };

    if (navegar) {
        return <Navigate to="/" />; // Cambia '/' por la ruta a la que deseas navegar
    }

    return (
        <div className="seleccionar-vuelos">
            {busqueda?.tipoTrayecto === "Ida y vuelta" ? (
                data.length > 0 ? (
                    <>
                        {/* Mostrar vuelos de ida */}
                        {renderBusquedaInfo()}
                        <h2>Vuelos de ida</h2>
                        {data.filter(vuelo => vuelo.fecha === busqueda.fechaIda).map((vuelo, index) => (
                            <div key={index}>
                                {busqueda.tipoPrecio === 'Primera Clase' ? (
                                    <VueloCard 
                                        vuelo={vuelo} 
                                        busqueda={busqueda2} 
                                        onSeleccionarTiquete={handleSeleccionarTiquete} 
                                    />
                                ) : (
                                    <VueloCard 
                                        vuelo={vuelo} 
                                        busqueda={busqueda1} 
                                        onSeleccionarTiquete={handleSeleccionarTiquete} 
                                    />
                                )}
                            </div>
                        ))}

                        {/* Mostrar vuelos de vuelta */}
                        <h2>Vuelos de vuelta</h2>
                        {data.filter(vuelo => vuelo.fecha === busqueda.fechaVuelta).map((vuelo, index) => (
                            <div key={index}>
                                {busqueda.tipoPrecio === 'Primera Clase' ? (
                                    <VueloCard 
                                        vuelo={vuelo} 
                                        busqueda={busqueda2} 
                                        onSeleccionarTiquete={handleSeleccionarTiquete} 
                                    />
                                ) : (
                                    <VueloCard 
                                        vuelo={vuelo} 
                                        busqueda={busqueda1} 
                                        onSeleccionarTiquete={handleSeleccionarTiquete} 
                                    />
                                )}
                            </div>
                        ))}
                    </>
                ) : (
                    <div>
                        <p>No hay paquetes de ida y vuelta disponibles</p>
                        <button classname='button-submit-vuelo'
                         onClick={manejarRegresar}>Regresar</button>
                    </div>
                )
            ) : (
                // Renderización para vuelos de solo ida
                data ? (
                    data.map((vuelo, index) => (
                        <div key={index}>
                            {index === 0 && renderBusquedaInfo()}
                            {busqueda.tipoPrecio === 'Primera Clase' ? (
                                    <VueloCard 
                                        vuelo={vuelo} 
                                        busqueda={busqueda2} 
                                        onSeleccionarTiquete={handleSeleccionarTiquete} 
                                    />
                                ) : (
                                    <VueloCard 
                                        vuelo={vuelo} 
                                        busqueda={busqueda1} 
                                        onSeleccionarTiquete={handleSeleccionarTiquete} 
                                    />
                                )
                            }
                        </div>
                    ))
                ) : (
                    <div>
                        <p>No hay resultados disponibles</p>
                        <button classname='button-submit-vuelo'
                         onClick={manejarRegresar}>Regresar</button>
                    </div>
                )
            )}
            {mostrarSeleccionarTiquetes && (
                <SeleccionarTiquetes
                    vuelo={vueloSeleccionado}
                    operacion={operacionSeleccionada}
                    onClose={handleCloseSeleccionarTiquetes}
                />
            )}
        </div>
    );    
};

export default SeleccionarVuelos;
