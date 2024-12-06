import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { getDataWithToken, postDataWithToken } from '../services/Api';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/ForoUsuario.css';

const CrearForoAdmin = () => {
    const { token } = useContext(UserContext);
    const [forumData, setForumData] = useState(null);
    const [responseText, setResponseText] = useState('');
    const [canRespond, setCanRespond] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const query = new URLSearchParams(location.search);
    const id_foro = query.get('id');

    const fetchForumData = async () => {
        try {
            if (!token || !id_foro) return;
            const response = await getDataWithToken(`/api/foro/${id_foro}`, token);
            if (response && response.length > 0) {
                setForumData(response[0]);
                // Verificar si se puede responder
                await verificarRespuesta(response[0].id_mensaje);
            }
        } catch (error) {
            console.error('Error al obtener los datos del foro:', error);
        }
    };

    // Llamar a la API para obtener los datos del foro
    useEffect(() => {

        fetchForumData();
    }, [token, id_foro]);

    // Función para verificar si el último mensaje es de un cliente
    const verificarRespuesta = async (id_mensaje) => {
        try {
            const response = await getDataWithToken(`/api/verificar_administrador_respuesta/${id_mensaje}`, token);
            setCanRespond(!response); // Si es false significa que el último mensaje es de un cliente
        } catch (error) {
            console.error('Error al verificar la respuesta del administrador:', error);
        }
    };

    const handleSubmitResponse = async () => {
        if (!responseText.trim()) {
            alert('Por favor escribe una respuesta.');
            return;
        }

        try {
            // Enviar respuesta a la API
            await postDataWithToken(`/api/foro/${forumData.id_mensaje}/respuesta`, { respuesta: responseText }, token);

            // Volver a cargar los datos del foro para mostrar la nueva respuesta
            await fetchForumData();

            // Limpiar el campo de texto después de enviar
            setResponseText('');
        } catch (error) {
            console.error('Error al enviar la respuesta:', error);
            alert('No se pudo enviar la respuesta');
        }
    };

    return (
        <div className="crear-foro-container">
            <div className="flex items-center justify-center mb-6">
                <h1 className="text-4xl font-bold text-center text-red-600 mr-4">Foro Admin</h1>
                <img src='/icons/edit.svg' alt="Editar" className="w-8 h-8" />
            </div>

            {forumData ? (
                <div className="foro-cajon">
                    <h2>Título: {forumData.titulo}</h2>
                    <p>Descripción: {forumData.descripcion}</p>
                    <p>Archivos: {forumData.archivos && forumData.archivos.length > 0 ? forumData.archivos.join(', ') : 'Ninguno'}</p>
                    <p>Fecha de creación: {new Date(forumData.fecha_creacion).toLocaleString()}</p>

                    <h3>Respuestas:</h3>
                    {forumData.respuestas && forumData.respuestas.length > 0 ? (
                        forumData.respuestas.map(resp => (
                            <div key={resp.id_respuesta} className="respuesta-cajon">
                                <div className="respuesta-header">
                                    <strong>{resp.Nombre}</strong> {/* Nombre del autor */}
                                    <span>{new Date(resp.fecha_creacion).toLocaleString()}</span>
                                </div>
                                <p>{resp.respuesta}</p>
                            </div>
                        ))
                    ) : (
                        <p>No hay respuestas aún.</p>
                    )}

                    {/* Mostrar textarea y botón solo si se puede responder */}
                    {canRespond ? (
                        <div>
                            <textarea 
                                value={responseText}
                                onChange={(e) => setResponseText(e.target.value)}
                                placeholder="Escribe tu respuesta aquí"
                                className="w-full p-2 border rounded-md mb-3"
                                rows={6}
                            />
                            <button 
                                onClick={handleSubmitResponse}
                                disabled={!responseText.trim()}
                                className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-300"
                            >
                                Enviar Respuesta
                            </button>
                        </div>
                    ) : (
                        <p className="text-gray-500">No puedes responder a este mensaje.</p>
                    )}
                </div>
            ) : (
                <p>Cargando datos del foro...</p> // Mensaje de carga
            )}
        </div>
    );
};

export default CrearForoAdmin;