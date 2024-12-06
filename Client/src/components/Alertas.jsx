import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import '../styles/Alerta.css';

const Alertas = ({ mensaje, redirige, link, onConfirm, onCancel, onClick}) => {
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
        if (onClick) onClick();
    };

    const handleConfirm = () => {
        setMostrarAlerta(false);
        if (onConfirm) onConfirm();
    };

    if (!mostrarAlerta) {
        return null;
    }

    const renderButtons = () => {
        if (redirige && link) {
            return (
                <Link to={link} className="btn-alerta">
                    Aceptar
                </Link>
            );
        } else if (onConfirm || onCancel) {
            return (onConfirm && !onCancel) ? (
                <button onClick={handleConfirm} className="btn-alerta btn-confirm">
                    Confirmar
                </button>
            ) : (
                <div className="buttons-decisions">
                    <button onClick={handleConfirm} className="btn-alerta btn-confirm">
                        Confirmar
                    </button>
                    <button onClick={handleCerrarAlerta} className="btn-alerta btn-cancel">
                        Cancelar
                    </button>
                </div>
            );
        } else {
            return (
                <button onClick={handleCerrarAlerta} className="btn-alerta">
                    Aceptar
                </button>
            );
        }
    };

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
                <p className="alerta-texto">{mensaje}</p>
                {renderButtons()}
            </div>
        </div>
    );
};

export default Alertas;