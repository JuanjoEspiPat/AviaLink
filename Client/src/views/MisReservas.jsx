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
        // Implement your ticket selection logic here
    };

    // Función para obtener las reservas
    const fetchReservas = async () => {
        try {
            const data = await getDataWithToken('/api/mis_reservas', token);
            console.log("Reservas obtenidas:", data);
            setReservas(data); // Guardar las reservas en el estado
        } catch (error) {
            setError("Error al obtener las reservas. Por favor, intenta nuevamente.");
            console.error("Error en fetchReservas:", error);
        }
    };

    // Efecto para cargar las reservas al montar el componente
    useEffect(() => {
        if (token) {
            fetchReservas();
        }
    }, [token]); // Dependencia del token

    return (
        <section className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">Mis Reservas</h1>
            {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
            {reservas.length === 0 ? (
                <p className="text-gray-600">No tienes reservas.</p>
            ) : (
                reservas.map((reserva) => (
                    <VueloCardReservas
                        key={reserva.id}
                        vuelo={{
                            id: reserva.id,
                            ciudadOrigen: reserva.ciudadOrigen || 'Ciudad de Origen', // Añadir campos faltantes
                            ciudadDestino: reserva.ciudadDestino || 'Ciudad de Destino',
                            hora: reserva.hora || '00:00',
                            horaLlegada: reserva.horaLlegada || '00:00',
                            numeroAsiento: reserva.numeroAsiento,
                            clase: reserva.clase,
                            precio: reserva.precio,
                            fecha: reserva.fecha,
                            estado: reserva.estado,
                            numeroMaletas: reserva.numeroMaletas,
                            vuelo_id: reserva.vuelo_id,
                            usuario_id: reserva.usuario_id
                        }}
                        onSeleccionarTiquete={handleSeleccionarReserva}
                    />
                ))
            )}
        </section>
    );
};

export default MisReservas;