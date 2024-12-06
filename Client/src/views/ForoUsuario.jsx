import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { getDataWithToken, postDataWithToken } from '../services/Api';
import { useNavigate } from 'react-router-dom';
import '../styles/ForoUsuario.css';

const ForoUsuario = () => {
    const { token } = useContext(UserContext);
    const [forumMessages, setForumMessages] = useState([]);
    const [responses, setResponses] = useState({}); // Para almacenar las respuestas del usuario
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
            const messages = await getDataWithToken('/api/foro/mis_mensajes', token);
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
                    msg.id === id ? { ...msg, respuestas: [...(msg.respuestas || []), { nombre: "Tú", fecha: new Date().toLocaleString(), respuesta: responses[id] }] } : msg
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

    const handleCloseForumMessage = async (id) => {
        try {
            // Aquí puedes implementar la lógica para cerrar o eliminar el mensaje
            // Por ejemplo, puedes hacer una solicitud DELETE a tu API si es necesario.
            
            // Simulación de cierre de foro (puedes reemplazar con lógica real)
            alert(`Mensaje ${id} cerrado`);
            
            // Actualizar el estado para eliminar el mensaje cerrado
            setForumMessages(prevMessages => prevMessages.filter(msg => msg.id !== id));
        } catch (error) {
            console.error('Error al cerrar el mensaje:', error);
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
                            {msg.titulo && <h4 className="font-bold mb-2">{msg.titulo}</h4>}
                            <p className="mb-2">{msg.mensaje}</p>
                            {msg.archivos && msg.archivos.length > 0 && (
                                <div className="text-sm text-blue-600 mb-2">
                                    Archivos adjuntos: {msg.archivos.join(', ')}
                                </div>
                            )}
                            <p className="text-sm text-gray-600">
                                Enviado: {new Date(msg.fecha_creacion).toLocaleString()}
                            </p>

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

                            {/* Botón para cerrar el mensaje */}
                            <button 
                                onClick={() => handleCloseForumMessage(msg.id)} // Cerrar mensaje específico
                                className="cerrar-foro-button"
                            >
                                Cerrar Mensaje
                            </button>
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