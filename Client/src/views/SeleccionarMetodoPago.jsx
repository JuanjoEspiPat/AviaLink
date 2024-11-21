import { Link } from "react-router-dom";
import Grid from '@mui/material/Grid2';
import Cards from 'react-credit-cards-2';
import 'react-credit-cards-2/dist/es/styles-compiled.css';
import '../styles/MetodosPago.css';
import { useEffect, useState, useContext } from "react";
import { deleteDataWithToken, getDataWithToken } from "../services/Api";
import { UserContext } from "../context/UserContext";
import Alertas from "../components/Alertas";

// Change the props to use proper destructuring
const SeleccionarMetodoPago = ({ totalCompra, onVolver }) => {
    const { token } = useContext(UserContext);
    const [tarjetas, setTarjetas] = useState([]);
    const [focusedId, setFocusedId] = useState(null);

    useEffect(() => {
        const fetchTarjetas = async () => {
            const response = await getDataWithToken(`/api/tarjetas`, token);
            if (response.length > 0) {
                setTarjetas(response);
            }
        };

        fetchTarjetas();
    }, [token]); // Added token to dependency array

    const tarjetasCredito = tarjetas.filter(tarjeta => tarjeta.tipoTarjeta === "Credito");
    const tarjetasDebito = tarjetas.filter(tarjeta => tarjeta.tipoTarjeta === "Debito");

    const handleFocusChange = (id) => {
        setFocusedId(focusedId === id ? null : id);
    };

    const handleComprarTodo = async () => {
        if (focusedId === null) {
            Alertas('error', 'Selecciona una tarjeta para continuar');
        } else {
            console.log('Compra realizada');
        }
    }

    const numeroTarjeta = (numero) => {
        const size = numero.length;
        const ocultar = size - 8;
        const ocultarNumero = numero.slice(0, ocultar);
        const primeraParte = numero.slice(0, 4);
        const ultimaParte = numero.slice(-4);
        const numeroFinal = primeraParte + ocultarNumero.replace(/\d/g, '*') + ultimaParte;
        return numeroFinal;
    }

    return (
        <section className="section-metodos-pago">
            <h1 className="title">SELECCIONAR METODO DE PAGO</h1>
            <Grid container spacing={2}>
                {/* Columna de tarjetas de crédito */}
                <Grid size={{ xs: 12, md: 6 }} className="tarjetas">
                    {tarjetasCredito.length > 0 && <h2 className="titulo-tipo">Credito</h2>}
                    {tarjetasCredito.map((tarjeta) => (
                        <div key={tarjeta.id} 
                             className={`container-card ${focusedId === tarjeta.id ? 'container-card-select' : ''}`} 
                             onClick={() => handleFocusChange(tarjeta.id)}>
                            <Cards
                                number={numeroTarjeta(tarjeta.numeroTarjeta)}
                                expiry={tarjeta.fechaVencimiento.slice(2, 7).replace('-', '/')}
                                cvc={tarjeta.codigoSeguridad}
                                name={tarjeta.nombreTitular}
                                locale={{ valid: 'VÁLIDO HASTA' }}
                                preview={true}
                            />
                            <div className="options-pagos">
                                <p className="roboto-bold titulo-pagos">Cupo</p>
                                <p className="roboto-medium valor-pagos">${tarjeta.cupo.toLocaleString()}</p>
                            </div>
                        </div>
                    ))}
                </Grid>

                {/* Columna de tarjetas de débito */}
                <Grid size={{ xs: 12, md: 6 }} className="tarjetas">
                    {tarjetasDebito.length > 0 && <h2 className="titulo-tipo">Debito</h2>}
                    {tarjetasDebito.map((tarjeta) => (
                        <div key={tarjeta.id} 
                             className={`container-card ${focusedId === tarjeta.id ? 'container-card-select' : ''}`} 
                             onClick={() => handleFocusChange(tarjeta.id)}>
                            <Cards
                                number={numeroTarjeta(tarjeta.numeroTarjeta)}
                                expiry={tarjeta.fechaVencimiento.slice(2, 7).replace('-', '/')}
                                cvc={tarjeta.codigoSeguridad}
                                name={tarjeta.nombreTitular}
                                locale={{ valid: 'VÁLIDO HASTA' }}
                            />
                            <div className="options-pagos">
                                <p className="roboto-bold titulo-pagos">Saldo</p>
                                <p className="roboto-medium valor-pagos">${tarjeta.saldo.toLocaleString()}</p>
                            </div>
                        </div>
                    ))}
                </Grid>
            </Grid>
            <div className="precio-container-carrito-2">
                <div className="precio-carrito">
                    <h3>Total de la compra: </h3>
                    <div className="precio-carrito-2">
                        <p className='precio-tipo'>COP</p>
                        <p className='precio-valor'>${totalCompra?.toLocaleString()}</p>
                    </div>
                </div>
                <div className="precio-container-carrito">
                    <button 
                        className="button-submit roboto-bold" 
                        onClick={handleComprarTodo}
                    >
                        PAGAR
                    </button>
                    <button
                        className="roboto-bold btn-cancel button-submit"
                        onClick={onVolver}
                    >
                        VOLVER
                    </button>
                    <Link 
                        to='/metodos_pago' 
                        style={{maxWidth:'250px'}} 
                        className="roboto-bold btn-cancel button-submit">
                        AGREGAR TARJETA
                    </Link>
                </div>
            </div>
        </section>
    );
}

export default SeleccionarMetodoPago;