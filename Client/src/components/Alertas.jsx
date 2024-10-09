import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import '../styles/Alerta.css';

const Alertas = ({ mensaje, redirige, link, onConfirm, onCancel }) => {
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
        if (onCancel) onCancel();
    };

    const handleConfirm = () => {
        setMostrarAlerta(false);
        if (onConfirm) onConfirm();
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
                ) : onConfirm ? (
                    <div className="buttons-decisions">
                        <button onClick={handleConfirm} className="btn-alerta btn-confirm">
                            Confirmar
                        </button>
                        <button onClick={handleCerrarAlerta} className="btn-alerta btn-cancel">
                            Cancelar
                        </button>
                    </div>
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