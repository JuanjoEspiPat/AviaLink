import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import '../styles/Alerta.css';

const Alertas = ({ mensaje, redirige, link }) => {
    const [mostrarAlerta, setMostrarAlerta] = useState(true);
    const alertaRef = useRef(null);

    useEffect(() => {
        if (mostrarAlerta && alertaRef.current) {
            alertaRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
            alertaRef.current.focus();
        }
    }, [mostrarAlerta]);

    const handleCerrarAlerta = () => {
        setMostrarAlerta(false);
    };

    if (!mostrarAlerta) {
        return null;
    }

    return (
        <div className="alerta-container">
            <div className="overlay"></div>
            <div 
                ref={alertaRef} 
                className="alerta" 
                tabIndex="-1" 
                role="dialog" 
                aria-labelledby="alertaTitle"
            >
                <h2 id="alertaTitle" className="sr-only">Alerta</h2>
                <p>{mensaje}</p>
                {redirige && link ? (
                    <Link to={link} className="btn-alerta">
                        Aceptar
                    </Link>
                ) : (
                    <button onClick={handleCerrarAlerta} className="btn-alerta">
                        Aceptar
                    </button>
                )}
            </div>
        </div>
    );
};

export default Alertas;