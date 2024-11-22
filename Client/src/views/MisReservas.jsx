import React, { useEffect, useState, useContext } from 'react';
import VueloCardReservas from "../components/VueloCardReservas";
import { UserContext } from "../context/UserContext";
import { getDataWithToken } from '../services/Api';
import '../styles/MisReservas.css';
import { useNavigate } from 'react-router-dom'; 

const MisReservas = () => {
    const [reservas, setReservas] = useState([]);
    const [error, setError] = useState("");
    const { token } = useContext(UserContext);
    const navigate = useNavigate(); 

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

    const eliminarReservaPorId = (idReserva) => {
        setReservas((prevReservas) => 
            prevReservas.filter((reserva) => reserva.id_reserva !== idReserva)
        );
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
                        onReservaEliminada={eliminarReservaPorId}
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
        </section>
    );
};

export default MisReservas;