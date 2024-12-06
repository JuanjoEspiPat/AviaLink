import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { getDataWithToken, postDataWithToken } from '../services/Api';
import { useNavigate } from 'react-router-dom';
import '../styles/ForoUsuario.css';
import Alertas from '../components/Alertas';

const ForoUsuario = () => {
    const { token } = useContext(UserContext);
    const [forums, setForums] = useState([]);
    const [resolvedForums, setResolvedForums] = useState([]); // Para almacenar los foros desactivados
    const [alertMessage, setAlertMessage] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        if (token) {
            fetchForumMessages();
            fetchResolvedForums(); // Cargar foros desactivados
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

    const fetchResolvedForums = async () => {
        try {
            if (!token) return;
            const response = await getDataWithToken('/api/foros_desactivados', token);
            setResolvedForums(response); // Almacena los foros desactivados
        } catch (error) {
            console.error('Error al cargar foros desactivados:', error);
        }
    };

    const handleCrearForo = async () => {
        try {
            const response = await postDataWithToken('/api/foro', {}, token);
            if (response.detail === "No se crearon nuevos chats, todos ya existían.") {
                console.log(response.detail);
                setAlertMessage("Ya hay un foro en curso");
            }
            // Actualizar la lista de foros después de crear uno nuevo
            await fetchForumMessages();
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
                            <p>{msg.estado === "disponible" ? "Disponible" : "En curso"}</p>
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
                    onClick={handleCrearForo} // Redirige a CrearForo
                    className="foro-button"
                >
                    Crear Nuevo Foro
                </button>
                {/* Renderizar la alerta si hay un mensaje */}
                {alertMessage && <Alertas mensaje={alertMessage} />}
            </div>

            {/* Sección para mostrar foros desactivados */}
            <h2 className="mt-6 text-xl font-bold">Publicaciones Resueltas</h2>
            {resolvedForums.length > 0 ? (
                resolvedForums.map(foro => (
                    <div key={foro.id_foro} className="foro-cajon">
                        <h3>Administrador: {foro.nombre_administrador} {foro.apellido_administrador}</h3>
                        <p>Estado: {foro.estado}</p>
                    </div>
                ))
            ) : (
                <p>No hay publicaciones resueltas.</p>
            )}
        </div>
    );
};

export default ForoUsuario;