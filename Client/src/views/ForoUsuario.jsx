import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { getDataWithToken } from '../services/Api';
import { useNavigate } from 'react-router-dom';
import '../styles/ForoUsuario.css'

const ForoUsuario = () => {
    const { token } = useContext(UserContext);
    const [forumMessages, setForumMessages] = useState([]);
    const navigate = useNavigate();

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
            const messages = await getDataWithToken('/api/foro/', token);
            setForumMessages(messages);
        } catch (error) {
            console.error('Error al cargar mensajes:', error);
        }
    };

    // Ordenar los mensajes por fecha de creación (más reciente primero)
    const sortedMessages = [...forumMessages].sort((a, b) => new Date(b.fecha_creacion) - new Date(a.fecha_creacion));

    return (
        <div className="foro-container">
            <h1 className="foro-title">Mis Publicaciones</h1>

            {/* Lista de mensajes */}
            <div>
                {sortedMessages.length === 0 ? (
                    <p className="text-gray-500 text-center">No has enviado publicaciones aún.</p>
                ) : (
                    sortedMessages.map((msg) => (
                        <div key={msg.id} className="foro-message">
                            <h4 className="font-bold mb-2">{msg.titulo}</h4>
                            <p className="mb-2">{msg.mensaje}</p>
                            {msg.archivo && (
                                <div className="text-sm text-blue-600 mb-2">
                                    Archivo adjunto: {msg.archivo_nombre}
                                </div>
                            )}
                            <p className="text-sm text-gray-600">
                                Enviado: {new Date(msg.fecha_creacion).toLocaleString()}
                            </p>
                        </div>
                    ))
                )}
            </div>

            {/* Botón para crear nueva publicación */}
            <div className="foro-button-container">
                <button 
                    onClick={() => navigate('/crear_foro')} // Redirige a CrearForo
                    className="foro-button"
                >
                    Crear Nueva Publicación
                </button>
            </div>
        </div>
    );
};

export default ForoUsuario;