import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { getDataWithToken, deleteDataWithToken } from '../services/Api';
import { useNavigate } from 'react-router-dom';
import '../styles/ForoUsuario.css';
import Alertas from '../components/Alertas';

const ForoAdmin = () => {
    const { token } = useContext(UserContext);
    const [forums, setForums] = useState([]);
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

    const irAlForo = async (id_foro) => {
        try {
            const response = await getDataWithToken(`/api/foro/${id_foro}`, token);
            setForumsMessages(response);
            navigate(`/crear_foro_admin?id=${id_foro}`);
        } catch (error) {
            console.error('Error al responder:', error);
        }
    };

    const cerrarForo = async (id_foro) => {
        try {
            await deleteDataWithToken(`/api/foro/${id_foro}`, token);
            setAlertMessage("Foro cerrado correctamente.");
            // Actualizar la lista de foros después de cerrar uno
            fetchForumMessages();
        } catch (error) {
            console.error('Error al cerrar el foro:', error);
            setAlertMessage("No se pudo cerrar el foro.");
        }
    };

    useEffect(() => {
        if (alertMessage) {
            const timer = setTimeout(() => setAlertMessage(''), 3000); // Limpia después de 3 segundos
            return () => clearTimeout(timer); // Limpia el temporizador si se desmonta
        }
    }, [alertMessage]);

    return (
        <div className="foro-container">
            <h1 className="foro-title">Foros Administrativos</h1>

            {/* Lista de mensajes */}
            <div>
                {forums.map(msg => (
                    <div key={msg.id_foro} className="foro-message">
                        <div className="foro-message-header">
                            <h3>Administrador: {msg.nombre_cliente} {msg.apellido_cliente}</h3>
                            <p>{msg.estado === "disponible" ? "Disponible" : "En curso"}</p>
                        </div>
                        <p>{msg.mensaje}</p>
                        <div className="foro-message-responses">
                            {msg.respuestas && msg.respuestas.map((resp, index) => (
                                <div key={index} className="foro-message-response">
                                    <p>{resp.Nombre} - {new Date(resp.fecha_creacion).toLocaleString()}</p>
                                    <p>{resp.respuesta}</p>
                                </div>
                            ))}
                        </div>
                        <div className="foro-message-actions">
                            <button onClick={() => irAlForo(msg.id_foro)}>
                                Ir al foro
                            </button>
                            <button onClick={() => cerrarForo(msg.id_foro)}>
                                Cerrar Foro
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Renderizar la alerta si hay un mensaje */}
            {alertMessage && <Alertas mensaje={alertMessage} />}
        </div>
    );
};

export default ForoAdmin;