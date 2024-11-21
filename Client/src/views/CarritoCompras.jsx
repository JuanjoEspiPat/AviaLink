import React, { useState } from 'react';
import SeleccionarMetodoPago from './SeleccionarMetodoPago';
import '../styles/CarritoCompras.css';

const CarritoCompras = () => {
    const [mostrarMetodosPago, setMostrarMetodosPago] = useState(false);
    const [totalCompra, setTotalCompra] = useState(1000000);
    const handleComprarTodo = () => {
        setMostrarMetodosPago(true);
    }

    const Carrito = [
        {
            id:1,
            clase: 'Clase económica',
            numPasajeros: 2,
            vuelo:{
                "id": "2BBL9Z",
                "tipoVuelo": "Nacional",
                "ciudadDestino": "Bogotá",
                "costoPrimeraClase": 150000,
                "capacidad": 150,
                "fecha": "2024-12-05",
                "hora": "16:59:00",
                "ciudadOrigen": "Medellín",
                "costoClaseEconomica": 80000,
                "estado": "Programado",
                "tiempoVuelo": "16min"
            }
        },
        {
            id:2,
            clase: 'Clase económica',
            numPasajeros: 1,
            vuelo:{
                "id": "M6QXIV",
                "tipoVuelo": "Nacional",
                "ciudadDestino": "Bogotá",
                "costoPrimeraClase": 120000,
                "capacidad": 150,
                "fecha": "2024-12-05",
                "hora": "18:54:00",
                "ciudadOrigen": "Medellín",
                "costoClaseEconomica": 70000,
                "estado": "Programado",
                "tiempoVuelo": "16min"
            }
        }
    ]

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