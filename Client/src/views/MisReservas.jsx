import React, { useEffect, useState, useContext } from 'react';
import VueloCardReservas from "../components/VueloCardReservas";
import { UserContext } from "../context/UserContext";
import { getDataWithToken, deleteDataWithToken } from '../services/Api';
import '../styles/MisReservas.css';
import { useNavigate } from 'react-router-dom';
import Alertas from '../components/Alertas';

const MisReservas = () => {
    const [reservas, setReservas] = useState([]);
    const [error, setError] = useState("");
    const { token } = useContext(UserContext);
    const navigate = useNavigate();
    const [reservaEliminar, setReservaEliminar] = useState(null);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);

    // Función para obtener las reservas
    const fetchReservas = async () => {
        try {
            const data = await getDataWithToken('/api/mis_reservas', token);
            console.log("Reservas obtenidas:", data);
            setReservas(data);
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
    }, [token]);

    const handleEliminarReserva = async () => {
        if (!reservaEliminar) return;

        try {
            // Extraer id_vuelo y clase de la reserva a eliminar
            const { vuelo } = reservaEliminar;
            const id_vuelo = vuelo.id; // Asumiendo que el id del vuelo está en esta propiedad
            const clase = reservaEliminar.clase; // La clase de la reserva

            // Realizar la eliminación en el backend
            await deleteDataWithToken(`/eliminar_reserva/{id_reserva}?id_vuelo=${reservaEliminar.vuelo.id}&clase=${reservaEliminar.clase}?id_vuelo=${id_vuelo}&clase=${clase}`, token);
            
            // Actualizar el estado local
            setReservas(prevReservas => 
                prevReservas.filter(reserva => reserva.id_reserva !== reservaEliminar.id_reserva)
            );
            
            // Limpiar el estado de eliminación
            setReservaEliminar(null);
            setShowConfirmDialog(false);
        } catch (error) {
            console.error("Error al eliminar la reserva:", error);
            setError("Error al eliminar la reserva. Por favor, intenta nuevamente.");
        }
    };

    const handleConfirmDelete = (reserva) => {
        console.log("Reserva a eliminar:", reserva);
        setReservaEliminar(reserva);
        setShowConfirmDialog(true);
    };

    return (
        <section className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4 titulo-misReservas">RESERVAS</h1>
            {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
            
            {reservas.length > 0 ? (
                reservas.map((reserva) => (
                    <VueloCardReservas
                        key={reserva.id_reserva} 
                        reserva={reserva}
                        onEliminar={() => handleConfirmDelete(reserva)}
                    />
                ))
            ) : (
                <div className="no-reservas">
                    <p className="text-gray-600">No tienes reservas.</p>
                    <button 
                        onClick={() => navigate("/")} 
                        className="mt-4 bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
                    >
                        Regresar
                    </button>
                </div>
            )}

            {showConfirmDialog && reservaEliminar && (
                <Alertas
                    mensaje={`¿Estás seguro de que quieres cancelar la reserva del vuelo de ${reservaEliminar.vuelo.origen} a ${reservaEliminar.vuelo.destino}?`}
                    onConfirm={handleEliminarReserva}
                    onCancel={() => {
                        setReservaEliminar(null);
                        setShowConfirmDialog(false);
                    }}
                />
            )}
        </section>
    );
};

export default MisReservas;