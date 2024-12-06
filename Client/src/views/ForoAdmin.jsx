import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { getDataWithToken, postDataWithToken } from '../services/Api';
import { useNavigate } from 'react-router-dom';
import '../styles/ForoAdmin.css';

const ForoAdmin = () => {
    const { token } = useContext(UserContext);
    const [forumMessages, setForumMessages] = useState([]);
    const [responses, setResponses] = useState({}); // Para almacenar las respuestas del administrador
    const [showResponseBox, setShowResponseBox] = useState({}); // Para controlar la visibilidad del cuadro de respuesta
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

    const handleResponseChange = (id, value) => {
        setResponses(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmitResponse = async (id) => {
        try {
            if (!token) {
                console.error('No hay token de autenticación');
                return;
            }

            // Enviar la respuesta a la API
            await postDataWithToken(`/api/foro/${id}/respuesta`, { respuesta: responses[id] }, token);
            
            // Actualizar el estado para incluir la nueva respuesta
            setForumMessages(prevMessages => 
                prevMessages.map(msg => 
                    msg.id === id ? { ...msg, respuestas: [...(msg.respuestas || []), { nombre: "Admin", fecha: new Date().toLocaleString(), respuesta: responses[id] }] } : msg
                )
            );

            alert('Respuesta enviada exitosamente');
            setResponses(prev => ({ ...prev, [id]: '' })); // Limpiar el campo de respuesta
            setShowResponseBox(prev => ({ ...prev, [id]: false })); // Ocultar el cuadro de respuesta
        } catch (error) {
            console.error('Error al enviar la respuesta:', error);
            alert('No se pudo enviar la respuesta');
        }
    };

    const toggleResponseBox = (id) => {
        setShowResponseBox(prev => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <div className="foro-container">
            <h1 className="foro-title">Mensajes del Foro</h1>

            {/* Lista de mensajes */}
            <div>
                {forumMessages.length === 0 ? (
                    <p className="text-gray-500 text-center">No hay mensajes en el foro.</p>
                ) : (
                    forumMessages.map((msg) => (
                        <div key={msg.id} className="foro-message">
                            {msg.titulo && <h4 className="font-bold mb-2">{msg.titulo}</h4>}
                            <p className="mb-2">{msg.mensaje}</p>
                            <p className="text-sm text-gray-600">Enviado: {new Date(msg.fecha_creacion).toLocaleString()}</p>

                            {/* Mostrar respuestas */}
                            {msg.respuestas && msg.respuestas.length > 0 && (
                                <div className="respuestas-container mt-3">
                                    {msg.respuestas.map((resp, index) => (
                                        <div key={index} className="respuesta-item">
                                            <p><strong>{resp.nombre}</strong> respondió:</p>
                                            <p>{resp.respuesta}</p>
                                            <p className="text-sm text-gray-600">Enviado: {resp.fecha}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Botón para responder */}
                            <button 
                                onClick={() => toggleResponseBox(msg.id)}
                                className="respuesta-button"
                            >
                                Responder
                            </button>

                            {/* Cuadro para escribir respuesta */}
                            {showResponseBox[msg.id] && (
                                <>
                                    <textarea 
                                        placeholder="Escribe tu respuesta aquí..."
                                        value={responses[msg.id] || ''}
                                        onChange={(e) => handleResponseChange(msg.id, e.target.value)}
                                        className="mb-2 w-full border rounded-md p-2"
                                    />
                                    <button 
                                        onClick={() => handleSubmitResponse(msg.id)}
                                        className="respuesta-submit-button"
                                    >
                                        Enviar Respuesta
                                    </button>
                                </>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Botón para cerrar el foro */}
            <div className="foro-button-container">
                <button 
                    onClick={() => navigate('/crear_foro')} // Redirige a CrearForo
                    className="foro-button"
                >
                    Crear Nueva Publicación
                </button>
                {/* Aquí puedes agregar más funcionalidad si es necesario */}
            </div>
        </div>
    );
};

export default ForoAdmin;