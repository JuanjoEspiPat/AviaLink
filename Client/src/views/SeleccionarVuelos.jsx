import React, { useState, useEffect } from "react";
import { Link, Navigate, useLocation } from 'react-router-dom';
import VueloCard from "../components/VueloCard";
import Grid from '@mui/material/Grid2';
import SeleccionarTiquetes from "../components/SeleccionarTiquetes";
import '../styles/Vuelos.css';

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  return date.toLocaleDateString('en-US', options).replace(',', ',');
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
            if (busqueda && (busqueda.tipoPrecio === null || !busqueda.tipoPrecio)) {
                try {
                    setBusqueda1({ ...busqueda, tipoPrecio: "Clase económica" });
                    setBusqueda2({ ...busqueda, tipoPrecio: "Primera Clase" });
                } catch (error) {
                    console.error('Error fetching flight data:', error);
                }
            }
        };
    
        fetchData();
    }, [busqueda]);

    // Función para combinar vuelos de ida y vuelta en paquetes
    const combinarVuelosIdaVuelta = (vuelos) => {
        const vuelosPaquetes = [];
        const vuelosUsados = new Set();

        vuelos.forEach((vueloIda) => {
            if (vuelosUsados.has(vueloIda.id)) return;

            const vueloVuelta = vuelos.find(
                (vuelo) =>
                vuelo.ciudadOrigen === vueloIda.ciudadDestino &&
                vuelo.ciudadDestino === vueloIda.ciudadOrigen &&
                !vuelosUsados.has(vuelo.id)
            );

            if (vueloVuelta) {
                // Crear paquete de vuelo ida y vuelta
                const paquete = {
                    ...vueloIda,
                    precio: vueloIda.precio + vueloVuelta.precio, // Sumar precios
                    esPaquete: true,
                    vueloIda,
                    vueloVuelta,
                };
                vuelosPaquetes.push(paquete);
                vuelosUsados.add(vueloIda.id);
                vuelosUsados.add(vueloVuelta.id);
            }
        });

        return vuelosPaquetes;
    };

    const vuelosCombinados = combinarVuelosIdaVuelta(data || []);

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
                vuelosCombinados.length > 0 ? (
                    vuelosCombinados.map((paquete, index) => {
                        const paqueteClaseEconomica = {
                            ...paquete,
                            precio: paquete.vueloIda.costoClaseEconomica + paquete.vueloVuelta.costoClaseEconomica,
                        };
                        
                        const paquetePrimeraClase = {
                            ...paquete,
                            precio: paquete.vueloIda.costoPrimeraClase + paquete.vueloVuelta.costoPrimeraClase,
                        };
    
                        return (
                            <div key={index}>
                                {index === 0 && renderBusquedaInfo()}
                                {busqueda.tipoPrecio === 'Primera Clase' ? (
                                    <VueloCard 
                                        vuelo={paquetePrimeraClase} 
                                        busqueda={busqueda2} 
                                        onSeleccionarTiquete={handleSeleccionarTiquete} 
                                    />
                                ) : (
                                    <VueloCard 
                                        vuelo={paqueteClaseEconomica} 
                                        busqueda={busqueda1} 
                                        onSeleccionarTiquete={handleSeleccionarTiquete} 
                                    />
                                )
                            }
                            </div>
                        );
                    })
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
