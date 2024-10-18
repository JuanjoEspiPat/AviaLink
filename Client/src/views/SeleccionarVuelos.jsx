import "../styles/VueloCard.css";
import { Link, useLocation } from 'react-router-dom';
import VueloCard from "../components/VueloCard";
import { useEffect, useState } from "react";

const SeleccionarVuelos = () => {
    const location = useLocation();
    const { data, busqueda } = location.state || {};

    const [busqueda1, setBusqueda1] = useState("");
    const [busqueda2, setBusqueda2] = useState("");

    const renderBusquedaInfo = () => {
        if (!busqueda) return null;

        const { ciudadOrigen, ciudadDestino, fecha } = busqueda;
        let mensaje = '';

        if (ciudadOrigen && !ciudadDestino && !fecha) {
            mensaje = `Salida de ${ciudadOrigen} a cualquier ciudad:`;
        } else if (ciudadOrigen && ciudadDestino && !fecha) {
            mensaje = `Salida de ${ciudadOrigen} a ${ciudadDestino}:`;
        } else if (ciudadOrigen && !ciudadDestino && fecha) {
            mensaje = `Salida de ${ciudadOrigen} a cualquier ciudad / ${fecha}:`;
        } else if (ciudadOrigen && ciudadDestino && fecha) {
            mensaje = `Salida de ${ciudadOrigen} a ${ciudadDestino} / ${fecha}:`;
        }

        return (
            <div className="div-seleccionar-vuelos">
                <p className='roboto-bold p-seleccionar-vuelos'>{mensaje}</p>
                <button className='button-submit roboto-bold button-seleccionar-vuelos'>
                    <Link to='/' className="link-seleccionar-vuelos">Volver a buscar</Link>
                </button>
            </div>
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
    
    
    

    return (
        <div className="seleccionar-vuelos">
            {data ? (
                data.map((vuelo, index) => (
                    <div key={index}>
                        {index === 0 && renderBusquedaInfo()}
                        {busqueda.tipoPrecio === null ? (
                            <>
                                <VueloCard vuelo={vuelo} busqueda={busqueda1} />
                                <VueloCard vuelo={vuelo} busqueda={busqueda2} />
                            </>
                        ) : (
                            <VueloCard vuelo={vuelo} busqueda={busqueda} />
                        )}
                    </div>
                ))
            ) : (
                <p>No hay resultados disponibles</p>
            )}
        </div>
    );
};

export default SeleccionarVuelos;
