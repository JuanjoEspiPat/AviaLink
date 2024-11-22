import React, { useContext, useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import Grid from '@mui/material/Grid2';
import '../styles/SeleccionarTiquetes.css';
import { postDataWithToken } from '../services/Api';
import { UserContext } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';
import Alertas from './Alertas';

const SeleccionarTiquetes = ({ vuelo, operacion, onClose }) => {
    const navigate = useNavigate();
    const { token, updateUserData } = useContext(UserContext);
    const [cantidadTiquetes, setCantidadTiquetes] = useState("0");
    const [costoPrimeraClase, setCostoPrimeraClase] = useState(vuelo.costoPrimeraClase);
    const [costoClaseEconomica, setCostoClaseEconomica] = useState(vuelo.costoClaseEconomica);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const cambiarPrecioTiquete = (precio) => {
        if (cantidadTiquetes === "0") {
            return precio;
        }
        return precio * Number(cantidadTiquetes);

    }

    useEffect(() => {
        setCostoPrimeraClase(cambiarPrecioTiquete(vuelo.costoPrimeraClase));
        setCostoClaseEconomica(cambiarPrecioTiquete(vuelo.costoClaseEconomica));
    }, [cantidadTiquetes]);

    const handleSeleccionarTiquete = (clase) => {
        if (!token){
            navigate('/login');
            return;
        }

        if (cantidadTiquetes === "0") {
            setError("Selecciona la cantidad de tiquetes que deseas comprar");
            return;
        }
        submit(clase);
    };


    const submit = async (clase) => {
        try {
            if (operacion === 'Reservar') {
                navigate('/reservar_vuelo', {
                    state: {
                        id: vuelo.id,
                        clase: clase,
                        cantidad: cantidadTiquetes
                    }
                });
            } else {
                const data = {
                    "clase": clase,
                    "vuelo_id": vuelo.id,
                    "num_pasajeros": cantidadTiquetes
                }
                try {
                    const response = await postDataWithToken('/api/agregar_a_carrito', data, token);
                    setSuccess(`Tiquetes agregados al carrito de compras`);
                    updateUserData();
                } catch (error) {
                    console.error("Error al procesar la selección de tiquetes:", error);
                    setError(error.response.data.detail);
                }
            }
        }
        catch (error) {
            console.error("Error al procesar la selección de tiquetes:", error);
            setError(error.response.data.detail);
        }
    }

    return ReactDOM.createPortal(
        <div className="alerta-container">
        {success ? (<Alertas mensaje={success} onConfirm={() => {setSuccess(""); onClose()  } }/>) :
        (
            <>
            <div className="overlay" onClick={onClose}></div>
            <div className="alerta" tabIndex="-1" role="dialog" aria-modal="true">
            <h2 className='roboto-bold titulo-select-tiquete' >{operacion} tiquetes</h2>
            <p className='roboto-regular titulo2-select-tiquete'>Vuelo de {vuelo.ciudadOrigen} a {vuelo.ciudadDestino}</p>
            <p className='roboto-regular titulo2-select-tiquete'>Selecciona clase de preferencia</p>
            <Grid container rowSpacing={1} columnSpacing={1}>
                <Grid size={6}>
                    <p className='roboto-bold precio-titulo-select'>
                        Precio
                    </p>
                    <div className='precio-valor-select'>
                        <p className="precio-tipo-select">
                            COP
                        </p>
                        <p className='roboto precio-monto-select'>
                        {Number(costoClaseEconomica).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                        </p>
                    </div>
                    <button className='roboto-bold button-submit' onClick={() => handleSeleccionarTiquete('ClaseEconomica')}>CLASE ECONOMICA</button>
                </Grid>
                <Grid size={6}>
                    <p className='roboto-bold precio-titulo-select'>
                        Precio
                    </p>
                    <div className='precio-valor-select'>
                        <p className="precio-tipo-select">
                            COP
                        </p>
                        <p className='roboto precio-monto-select'>
                            {Number(costoPrimeraClase).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                        </p>
                    </div>
                    <button className='roboto-bold  button-submit' onClick={() => handleSeleccionarTiquete('PrimeraClase')}>PRIMERA CLASE</button>
                </Grid>
                <Grid size={6} className='container-select-tiquete'>
                    <p className='roboto-bold titulo-select-tiquete'>Cantidad de personas que viajan:</p>
                </Grid>
                <Grid size={4} className='container-select-tiquete'>
                    <select 
                        onChange={(e) => {setCantidadTiquetes(e.target.value); setError('')} }
                        value={cantidadTiquetes}
                        className='select-vuelo'>
                        <option value="0">Seleccionar</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                        <option value="5">5</option>
                    </select>
                </Grid>
                <Grid size={12}>
                    <p className="roboto-bold error-message">{error}</p>
                </Grid>
            </Grid>
            <button className='roboto-bold btn-password btn-cancel button-submit' onClick={onClose}>Cerrar</button>
        </div>
        </>
        )
        }
        
    </div>,
    document.body
);
};

export default SeleccionarTiquetes;