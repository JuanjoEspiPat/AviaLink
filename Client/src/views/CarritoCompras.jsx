import React, { useState, useEffect, useContext } from 'react';
import SeleccionarMetodoPago from './SeleccionarMetodoPago';
import VueloCardCarrito from '../components/VueloCardCarrito';
import '../styles/CarritoCompras.css';
import { getDataWithToken } from '../services/Api';
import { UserContext } from '../context/UserContext';

const CarritoCompras = () => {
    const { token } = useContext(UserContext);
    const [mostrarMetodosPago, setMostrarMetodosPago] = useState(false);
    const [totalCompra, setTotalCompra] = useState(0);
    const [vuelosCarrito, setVuelosCarrito] = useState({});

    useEffect(() => {
        ObtenerVuelosCarrito();
    }, []);

    useEffect(() => {
        calcularTotal();
    }, [vuelosCarrito]);

    const calcularTotal = () => {
        let total = 0;
        Object.values(vuelosCarrito).forEach(({ vuelo, clases }) => {
            Object.entries(clases).forEach(([nombreClase, cantidad]) => {
                const costo = nombreClase === 'PrimeraClase' 
                    ? vuelo.costoPrimeraClase 
                    : vuelo.costoClaseEconomica;
                total += costo * cantidad;
            });
        });
        setTotalCompra(total);
    };

    const handleComprarTodo = () => {
        setMostrarMetodosPago(true);
    }

    const ObtenerVuelosCarrito = async () => {
        try {
            const response = await getDataWithToken('/api/vuelos_carrito', token);
            setVuelosCarrito(response);
        } catch (error) {
            console.error("Error al obtener los vuelos del carrito:", error);
        }
    }

    const handleVolver = () => {
        setMostrarMetodosPago(false);
    }

    if (mostrarMetodosPago) {
        return <SeleccionarMetodoPago 
                    totalCompra={totalCompra}
                    onVolver={handleVolver}
                />;
    }

    const renderVuelosCarrito = () => {
        return Object.entries(vuelosCarrito).flatMap(([vueloId, vueloData]) => {
            const { vuelo, clases } = vueloData;
            return Object.entries(clases).map(([nombreClase, cantidad]) => {
                if (cantidad > 0) {
                    const vueloInfo = {
                        ...vuelo
                    };
                    
                    return (
                        <VueloCardCarrito
                            key={`${vueloId}-${nombreClase}`}
                            vuelo={vueloInfo}
                            clase={nombreClase}
                            cantidad={cantidad} // Pasamos la cantidad como prop separada
                            precioTotal={totalCompra}
                        />
                    );
                }
                return null;
            }).filter(Boolean);
        });
    };

    return (
        <section className="section-carrito">
            <h1 className="title">CARRITO DE COMPRAS</h1>

            <div className="vuelos-carrito">
                {renderVuelosCarrito()}
            </div>
            <div className="precio-container-carrito">
                <div className="precio-carrito">
                    <h3>Total de la compra: </h3>
                    <div className="precio-carrito-2">
                        <p className='precio-tipo'>COP</p>
                        <p className='precio-valor'>{totalCompra.toLocaleString()}</p>
                    </div>
                </div>
                <button 
                    className="button-submit roboto-bold" 
                    onClick={handleComprarTodo}
                >
                    COMPRAR TODO
                </button>
            </div>
        </section>
    );
}

export default CarritoCompras;