import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { getDataWithToken, postDataWithToken } from '../services/Api';
import { useNavigate } from 'react-router-dom';
import '../styles/ForoUsuario.css';
import Alertas from '../components/Alertas';

const ForoUsuario = () => {
    const { token } = useContext(UserContext);
    const [forums, setForums] = useState([]);
    const [responses, setResponses] = useState({}); // Para almacenar las respuestas del usuario
    const [showResponseBox, setShowResponseBox] = useState({}); // Para controlar la visibilidad del cuadro de respuesta
    const [forumsMessages, setForumsMessages] = useState([]); // Para almacenar los mensajes de los foros
    const navigate = useNavigate();
    const [alertMessage, setAlertMessage] = useState('');

    useEffect(() => {
        if (token) {
            fetchForumMessages();
        }
    }, [token]);

    const fetchForumMessages = async () => {
        try {
            if (!token) {
                console.error('No hay token de autenticación');
                return;
            }
            const foros = await getDataWithToken('/api/foros', token);
            setForums(foros);
        } catch (error) {
            console.error('Error al cargar mensajes:', error);
        }
    };

    const handleCrearForo = async () => {
        try {
            const response = await postDataWithToken('/api/foro', {}, token);
            if (response.detail) {
                setAlertMessage("Ya hay un foro en curso"); // Actualiza el estado con el mensaje
            }
            // Actualizar la lista de foros después de crear uno nuevo
            await fetchForumMessages(); // Esperar a que se complete la actualización
        } catch (error) {
            console.error('Error al crear el foro:', error);
        }
    };


    useEffect(() => {
        if (alertMessage) {
            const timer = setTimeout(() => setAlertMessage(''), 3000); // Limpia después de 3 segundos
            return () => clearTimeout(timer); // Limpia el temporizador si se desmonta
        }
    }, [alertMessage]);

    const irAlForo = async (id_foro) => {
        try {
            const response = await getDataWithToken(`/api/foro/${id_foro}`, token);
            setForumsMessages(response);
            navigate(`/crear_foro?id=${id_foro}`);
        } catch (error) {
            console.error('Error al responder:', error);
        }
    }

    return (
        <div className="foro-container">
            <h1 className="foro-title">Mis Publicaciones</h1>

            {/* Lista de mensajes */}
            <div>
                {forums.map(msg => (
                    <div key={msg.id_foro} className="foro-message">
                        <div className="foro-message-header">
                            <h3>Administrador: {msg.nombre_administrador} {msg.apellido_administrador}</h3>
                            <p>{msg.estado === "disponible" ? "Disponible" : "No disponible"}</p>
                        </div>
                        <p>{msg.mensaje}</p>
                        <div className="foro-message-responses">
                            {msg.respuestas && msg.respuestas.map((resp, index) => (
                                <div key={index} className="foro-message-response">
                                    <p>{resp.nombre} - {resp.fecha}</p>
                                    <p>{resp.respuesta}</p>
                                </div>
                            ))}
                        </div>
                        <div className="foro-message-actions">
                            <button onClick={() => irAlForo(msg.id_foro)}>
                                Ir al foro
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Botón para crear nueva publicación */}
            <div className="foro-button-container">
                <button 
                    onClick={() => handleCrearForo()} // Redirige a CrearForo
                    className="foro-button"
                >
                    Crear Nuevo Foro
                </button>
                {/* Renderizar la alerta si hay un mensaje */}
                {alertMessage && <Alertas mensaje={alertMessage} />}
            </div>
        </div>
    );
};

export default ForoUsuario;