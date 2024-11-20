import React, { useEffect, useState, useContext } from 'react';
import VueloCardReservas from "../components/VueloCardReservas";
import { UserContext } from "../context/UserContext";
import { getDataWithToken } from '../services/Api';

const MisReservas = () => {
    const [reservas, setReservas] = useState([]);
    const [error, setError] = useState("");
    const { token } = useContext(UserContext);

    // Función para manejar la selección de una reserva
    const handleSeleccionarReserva = (vuelo, operacion) => {
        console.log("Seleccionar tiquete", vuelo, operacion);
    };

    // Función para obtener las reservas
    const fetchReservas = async () => {
        try {
            const data = await getDataWithToken('/api/mis_reservas', token);
            setReservas(data); // Guardar las reservas en el estado
        } catch (error) {
            setError("Error al obtener las reservas. Por favor, intenta nuevamente.");
            console.error(error);
        }
    };

    // Efecto para cargar las reservas al montar el componente
    useEffect(() => {
        fetchReservas();
    }, [token]); // Dependencia del token

    return (
        <section>
            <h1 className="title">Mis Reservas</h1>
            {error && <div className="error">{error}</div>}
            {reservas.length === 0 ? (
                <p>No tienes reservas.</p>
            ) : (
                reservas.map((reserva) => (
                    <VueloCardReservas
                        key={reserva.id}
                        vuelo={{
                            id: reserva.id,
                            numeroAsiento: reserva.numeroAsiento,
                            clase: reserva.clase,
                            precio: reserva.precio,
                            fecha: reserva.fecha,
                            estado: reserva.estado,
                            numeroMaletas: reserva.numeroMaletas,
                            vuelo_id: reserva.vuelo_id,
                            usuario_id: reserva.usuario_id
                        }}
                        operacion={handleSeleccionarReserva}
                    />
                ))
            )}
        </section>
    );
};

export default MisReservas;