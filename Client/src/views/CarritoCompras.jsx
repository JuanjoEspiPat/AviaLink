import React, { useState, useEffect, useContext } from 'react';
import SeleccionarMetodoPago from './SeleccionarMetodoPago';
import VueloCardCarrito from '../components/VueloCardCarrito';
import '../styles/CarritoCompras.css';
import { deleteDataWithToken, getDataWithToken } from '../services/Api';
import { UserContext } from '../context/UserContext';
import Alertas from '../components/Alertas';
import { Alert } from '@mui/material';

const CarritoCompras = () => {
    const { token, updateUserData } = useContext(UserContext);
    const [mostrarMetodosPago, setMostrarMetodosPago] = useState(false);
    const [totalCompra, setTotalCompra] = useState(0);
    const [vuelosCarrito, setVuelosCarrito] = useState({});
    const [vueloEliminar, setVueloEliminar] = useState(null);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [completo, setCompleto] = useState(true);
    const [tiquetes, setTiquetes] = useState([]);
    const [maletas, setMaletas] = useState([]);
    const [error, setError] = useState("");

    const ObtenerVuelosCarrito = async () => {
        try {
            const response = await getDataWithToken('/api/vuelos_carrito', token);
            setVuelosCarrito(response);
            updateUserData();
        } catch (error) {
            console.error("Error al obtener los vuelos del carrito:", error);
        }
    };

    const ObtenerTiquetes = async () => {
        try {
            const response = await getDataWithToken('/api/ver_carrito', token);
            setTiquetes(response);
        } catch (error) {
            console.error("Error al obtener los tiquetes:", error);
        }
    };

    const ObtenerPercioMaleta = async (id_tiquete) => {
        try {
            const response = await getDataWithToken(`/api/maletas?id_tiquete=${id_tiquete}`, token);
            //Copiar las maletas anteriores y agregarlas
            for (let i = 0; i < response.length; i++) {
                setMaletas([...maletas, response[i]]);
            }
        } catch (error) {
            console.error("Error al obtener las maletas:", error);
        }
    };

    useEffect(() => {
        ObtenerVuelosCarrito();
        ObtenerTiquetes();
        
    }, []);

    useEffect(() => {
        for (let i = 0; i < tiquetes.length; i++) {
            ObtenerPercioMaleta(tiquetes[i].id);
        }
    }, [tiquetes]);

    useEffect(() => {
        calcularTotal();
    }, [maletas]);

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

    const handleEliminarVuelo = async () => {
        if (!vueloEliminar) return;
        
        try {
            // Realizar la eliminación en el backend
            const response = await deleteDataWithToken(
                `/api/eliminar_carrito?vuelo_id=${vueloEliminar.id}&clase=${vueloEliminar.clase}`, 
                token
            );

            if (response) {
                // Eliminar completamente el vuelo del estado local
                const newVuelosCarrito = { ...vuelosCarrito };
                const vueloId = vueloEliminar.id;
                
                if (newVuelosCarrito[vueloId]) {
                    // Eliminar la clase específica
                    delete newVuelosCarrito[vueloId].clases[vueloEliminar.clase];
                    
                    // Si no quedan más clases, eliminar el vuelo completo
                    if (Object.keys(newVuelosCarrito[vueloId].clases).length === 0) {
                        delete newVuelosCarrito[vueloId];
                    }
                }

                setVuelosCarrito(newVuelosCarrito);
                updateUserData();
                // Actualizar la lista de vuelos desde el servidor
                await ObtenerVuelosCarrito();
            }
            
            // Limpiar el estado de eliminación
            setVueloEliminar(null);
            setShowConfirmDialog(false);
        } catch (error) {
            console.error("Error al eliminar el vuelo del carrito:", error);
        }
    };

    const handleConfirmDelete = (vuelo, clase) => {
        setVueloEliminar({ ...vuelo, clase });
        setShowConfirmDialog(true);
    };

    const renderVuelosCarrito = () => {
        return Object.entries(vuelosCarrito).flatMap(([vueloId, vueloData]) => {
            const { vuelo, clases } = vueloData;
            return Object.entries(clases).map(([nombreClase, cantidad]) => {
                if (cantidad > 0) {
                    return (
                        <VueloCardCarrito
                            key={`${vueloId}-${nombreClase}`}
                            vuelo={vuelo}
                            clase={nombreClase}
                            cantidad={cantidad}
                            precioTotal={totalCompra}
                            onEliminar={() => handleConfirmDelete(vuelo, nombreClase)}
                            onComplete={() => EsCompleto()}
                        />
                    );
                }
                return null;
            }).filter(Boolean);
        });
    };

    const EsCompleto = () => {
        setCompleto(true);
        console.log("HOAAAA");
    }

    const handleComprarTodo = () => {
        if (completo){
            setMostrarMetodosPago(true);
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

    return (
        <section className="section-carrito">
            <h1 className="title">CARRITO DE COMPRAS</h1>
            {Object.keys(vuelosCarrito).length === 0 ? (
                <Alert variant="outlined" severity="error">No ha agregado ningún vuelo</Alert>
            ) : (
                <>
                    <div className="vuelos-carrito">
                        {renderVuelosCarrito()}
                    </div>
                    <div className="precio-container-carrito">
                        <div className="precio-carrito">
                            <h3>Total de la compra: </h3>
                            <div className="precio-carrito-2">
                                <p className="precio-tipo">COP</p>
                                <p className="precio-valor">{totalCompra.toLocaleString()}</p>
                            </div>
                        </div>
                        <button 
                            className="button-submit roboto-bold" 
                            onClick={handleComprarTodo}
                        >
                            COMPRAR TODO
                        </button>
                    </div>
                    {showConfirmDialog && vueloEliminar && (
                        <Alertas
                            mensaje={`¿Estás seguro de que quieres eliminar el vuelo de ${vueloEliminar.ciudadOrigen} a ${vueloEliminar.ciudadDestino}?`}
                            onConfirm={handleEliminarVuelo}
                            onCancel={() => {
                                setVueloEliminar(null);
                                setShowConfirmDialog(false);
                            }}
                        />
                    )}
                    {error && <Alertas mensaje={error} />}
                </>
            )}
        </section>
    );
};

export default CarritoCompras;