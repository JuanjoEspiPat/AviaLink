import { useState } from "react";
import { Link } from "react-router-dom";
import '../styles/Alerta.css';

const Alertas = ({ mensaje, redirige, link }) => {
    const [mostrarAlerta, setMostrarAlerta] = useState(true); // Estado para mostrar/ocultar la alerta

    const handleCerrarAlerta = () => {
        setMostrarAlerta(false); // Cambia el estado para ocultar la alerta
    };

    if (!mostrarAlerta) {
        return null; // No muestra la alerta si `mostrarAlerta` es false
    }

    return (
        <div>
            <div className="overlay"></div>
            <div className="alerta">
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
