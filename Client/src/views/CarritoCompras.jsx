import React, { useState } from 'react';
import SeleccionarMetodoPago from './SeleccionarMetodoPago';
import '../styles/CarritoCompras.css';

const CarritoCompras = () => {
    const [mostrarMetodosPago, setMostrarMetodosPago] = useState(false);
    const [totalCompra, setTotalCompra] = useState(1000000);
    const handleComprarTodo = () => {
        setMostrarMetodosPago(true);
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

    return (
        <section className="section-carrito">
            <h1 className="title">CARRITO DE COMPRAS</h1>

            <div className="precio-container-carrito">
                <div className="precio-carrito">
                    <h3>Total de la compra: </h3>
                    <div className="precio-carrito-2">
                        <p className='precio-tipo'>COP</p>
                        <p className='precio-valor'>{totalCompra}</p>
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