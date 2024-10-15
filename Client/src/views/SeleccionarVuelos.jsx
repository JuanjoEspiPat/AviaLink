import { useState, useEffect } from "react";
import "../styles/VueloCard.css";
import { Link, useLocation } from 'react-router-dom';
import VueloCard from "../components/VueloCard";

const SeleccionarVuelos = () => {
    const location = useLocation();
    const { data, busqueda } = location.state || {};

    console.log(busqueda.ciudadOrigen, busqueda.ciudadDestino, busqueda.fecha);

    return (
        <div className="seleccionar-vuelos">
            {data ? (
                data.map((vuelo, index) => (
                    <div key={index}>
                        {index === 0 && (
                            <>
                            {/* Condición 0: No hay ciudadOrigen ni ciudadDestino ni fecha */}
                            {!busqueda.ciudadOrigen && busqueda.ciudadOrigen !== '' && 
                            !busqueda.ciudadDestino && busqueda.ciudadDestino !== '' && 
                            !busqueda.fecha && busqueda.fecha !== '' && (
                                <p className='roboto-bold' style={{ color: 'black', fontSize: '20px', textAlign: 'left', marginLeft: '15%', marginBottom: '10px' }}>
                                Salida de cualquier ciudad a cualquier ciudad:
                                </p>
                            )}

                            {/* Condición 1: No hay ciudadDestino ni fecha, pero hay ciudadOrigen */}
                            {busqueda.ciudadOrigen && busqueda.ciudadOrigen !== '' && 
                            !busqueda.ciudadDestino && busqueda.ciudadDestino !== '' && 
                            !busqueda.fecha && busqueda.fecha !== '' && (
                                <p className='roboto-bold' style={{ color: 'black', fontSize: '20px', textAlign: 'left', marginLeft: '15%', marginBottom: '10px' }}>
                                Salida de {busqueda.ciudadOrigen} a cualquier ciudad:
                                </p>
                            )}

                            {/* Condición 2: No hay ciudadOrigen ni fecha, pero hay ciudadDestino */}
                            {!busqueda.ciudadOrigen && busqueda.ciudadOrigen !== '' && 
                            busqueda.ciudadDestino && busqueda.ciudadDestino !== '' && 
                            !busqueda.fecha && busqueda.fecha !== '' && (
                                <p className='roboto-bold' style={{ color: 'black', fontSize: '20px', textAlign: 'left', marginLeft: '15%', marginBottom: '10px' }}>
                                Salida de cualquier ciudad a {busqueda.ciudadDestino}:
                                </p>
                            )}

                            {/* Condición 3: Hay ciudadOrigen y ciudadDestino, pero no hay fecha */}
                            {busqueda.ciudadOrigen && busqueda.ciudadOrigen !== '' && 
                            busqueda.ciudadDestino && busqueda.ciudadDestino !== '' && 
                            !busqueda.fecha && busqueda.fecha !== '' && (
                                <p className='roboto-bold' style={{ color: 'black', fontSize: '20px', textAlign: 'left', marginLeft: '15%', marginBottom: '10px' }}>
                                Salida de {busqueda.ciudadOrigen} a {busqueda.ciudadDestino}:
                                </p>
                            )}

                            {/* Condición 4: Hay ciudadOrigen y no hay ciudadDestino, pero hay fecha */}
                            {busqueda.ciudadOrigen && busqueda.ciudadOrigen !== '' && 
                            !busqueda.ciudadDestino && busqueda.ciudadDestino !== '' && 
                            busqueda.fecha && busqueda.fecha !== '' && (
                                <p className='roboto-bold' style={{ color: 'black', fontSize: '20px', textAlign: 'left', marginLeft: '15%', marginBottom: '10px' }}>
                                Salida de {busqueda.ciudadOrigen} a cualquier ciudad / {busqueda.fecha}:
                                </p>
                            )}

                            {/* Condición 5: No hay ciudadOrigen y hay ciudadDestino, pero hay fecha */}
                            {!busqueda.ciudadOrigen && busqueda.ciudadOrigen !== '' && 
                            busqueda.ciudadDestino && busqueda.ciudadDestino !== '' && 
                            busqueda.fecha && busqueda.fecha !== '' && (
                                <p className='roboto-bold' style={{ color: 'black', fontSize: '20px', textAlign: 'left', marginLeft: '15%', marginBottom: '10px' }}>
                                Salida de cualquier ciudad a {busqueda.ciudadDestino} / {busqueda.fecha}:
                                </p>
                            )}

                            {/* Condición 6: Hay ciudadOrigen y ciudadDestino y hay fecha */}
                            {busqueda.ciudadOrigen && busqueda.ciudadOrigen !== '' && 
                            busqueda.ciudadDestino && busqueda.ciudadDestino !== '' && 
                            busqueda.fecha && busqueda.fecha !== '' && (
                                <p className='roboto-bold' style={{ color: 'black', fontSize: '20px', textAlign: 'left', marginLeft: '15%', marginBottom: '10px' }}>
                                Salida de {busqueda.ciudadOrigen} a {busqueda.ciudadDestino} / {busqueda.fecha}:
                                </p>
                            )}
                            </>
                        )}
                        <VueloCard vuelo={vuelo} busqueda={busqueda} />
                    </div>
                ))
            ) : (
                <p>No hay resultados disponibles</p>
            )}
        </div>
    );
};

export default SeleccionarVuelos;