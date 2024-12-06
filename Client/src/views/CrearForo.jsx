import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { getDataWithToken, postDataWithToken } from '../services/Api';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/CrearForo.css';

const CrearForo = () => {
    const { token } = useContext(UserContext);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [files, setFiles] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [forumData, setForumData] = useState(null); // Para almacenar los datos del foro
    const navigate = useNavigate();
    const location = useLocation();
    const query = new URLSearchParams(location.search);
    const id_foro = query.get('id'); // Obtiene el valor del parámetro 'id'
    const [datosMensaje, setDatosMensaje] = useState({});

    // Llamar a la API para obtener los datos del foro
    useEffect(() => {
        const fetchForumData = async () => {
            try {
                if (!token || !id_foro) return; // Asegúrate de que haya un token y un id_foro
                const response = await getDataWithToken(`/api/foro/${id_foro}`, token);
                if (response && response.length > 0) {
                    setForumData(response[0]); // Asumiendo que la respuesta es un array y tomamos el primer elemento
                }
            } catch (error) {
                console.error('Error al obtener los datos del foro:', error);
            }
        };

        fetchForumData();
    }, [token, id_foro]);

    const handleSubmitQuestion = async () => {
        if (!title.trim() || !description.trim()) {
            alert('Por favor, completa el título y la descripción');
            return;
        }

        setIsSubmitting(true);
        try {
            if (!token) {
                alert('Por favor, inicia sesión primero');
                setIsSubmitting(false);
                return;
            }

            // Preparar el cuerpo de la solicitud
            const requestBody = {
                chat_id: id_foro, // Enviar el id_foro como chat_id
                titulo: title,
                mensaje: description,
                archivos: files.map(file => file.name), // Obtener los nombres de los archivos
            };

            // Enviar la publicación del foro
            const datos_mensaje = await postDataWithToken('/api/foro_mensaje/', requestBody, token);
            setDatosMensaje(datos_mensaje);
            navigate('/foro_usuario'); 
        } catch (error) {
            console.error('Error al enviar la pregunta:', error);
            alert('No se pudo enviar la pregunta');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files); // Convertir a array
        setFiles(selectedFiles); // Guardar los archivos seleccionados
    };

    // Renderizar según si hay datos del foro o no
    return (
        <div className="crear-foro-container">
            <div className="flex items-center justify-center mb-6">
                <h1 className="text-4xl font-bold text-center text-red-600 mr-4">Crear Nueva Publicación</h1>
                <img src='/icons/edit.svg' alt="Editar" className="w-8 h-8" />
            </div>

            {forumData ? (
                <div>
                    {/* Mostrar detalles del foro existente */}
                    <h2>Título: {forumData.titulo}</h2>
                    <p>Descripción: {forumData.descripcion}</p>
                    <p>Fecha de creación: {new Date(forumData.fecha_creacion).toLocaleString()}</p>
                    {/* Aquí puedes mostrar más detalles como respuestas */}
                    <h3>Respuestas:</h3>
                    {forumData.respuestas && forumData.respuestas.length > 0 ? (
                        forumData.respuestas.map(resp => (
                            <div key={resp.id_respuesta}>
                                <p>{resp.respuesta} - {new Date(resp.fecha_creacion).toLocaleString()}</p>
                            </div>
                        ))
                    ) : (
                        <p>No hay respuestas aún.</p>
                    )}
                </div>
            ) : (
                // Formulario para crear un nuevo mensaje
                <>
                    <label htmlFor="title-input" className="block mb-2 font-medium">Título</label>
                    <div className="crear-foro-title">
                        <input 
                            id="title-input"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Título de la publicación"
                            className="w-full border-none outline-none bg-transparent"
                            maxLength={100}
                        />
                    </div>

                    <label htmlFor="description-input" className="block mb-2 font-medium">Descripción</label>
                    <textarea 
                        id="description-input"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Escribe tu descripción aquí"
                        className="crear-foro-description"
                        maxLength={500}
                    />

                    <div className="crear-foro-file-input">
                        <div className="flex items-center mb-2">
                            <img src='/icons/attach_file.svg' alt="Adjuntar archivo" className="w-6 h-6 mr-2" />
                            <label className="text-sm font-medium text-gray-700">Adjuntar archivo (opcional)</label>
                        </div>
                        <input 
                            type="file"
                            onChange={handleFileChange}
                            multiple
                            className="w-full p-2 border rounded-md"
                        />
                        {files.length > 0 && (
                            <p className="text-sm text-gray-600 mt-2">Archivos seleccionados: {files.map(file => file.name).join(', ')}</p>
                        )}
                    </div>

                    <div className="crear-foro-button-container">
                        <button 
                            onClick={handleSubmitQuestion}
                            disabled={isSubmitting || !title.trim() || !description.trim() || !token}
                            className="crear-foro-button"
                        >
                            {isSubmitting ? 'Enviando...' : 'Enviar Publicación'}
                        </button>

                        <button 
                            onClick={() => navigate('/foro_usuario')}
                            className="volver-button"
                        >
                            Volver
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default CrearForo;