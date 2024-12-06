import React, { useState, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { postDataWithToken } from '../services/Api';
import { useNavigate } from 'react-router-dom';
import '../styles/CrearForo.css';

const CrearForo = () => {
    const { token } = useContext(UserContext);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [files, setFiles] = useState([]); // Cambiado a un array para múltiples archivos
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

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
                titulo: title,
                mensaje: description,
                archivos: files.map(file => file.name), // Obtener los nombres de los archivos
            };

            // Enviar la publicación del foro
            await postDataWithToken('/api/foro/', requestBody, token);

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

    return (
        <div className="crear-foro-container">
            <div className="flex items-center justify-center mb-6">
                <h1 className="text-4xl font-bold text-center text-red-600 mr-4">Crear Nueva Publicación</h1>
                <img 
                    src='/icons/edit.svg' 
                    alt="Editar" 
                    className="w-8 h-8"
                />
            </div>

            {/* Sección para el Título */}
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

            {/* Cuadro Grande para la Descripción */}
            <label htmlFor="description-input" className="block mb-2 font-medium">Descripción</label>
            <textarea 
                id="description-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Escribe tu descripción aquí"
                className="crear-foro-description"
                maxLength={500}
            />

            {/* Opción para Adjuntar Archivos */}
            <div className="crear-foro-file-input">
                <div className="flex items-center mb-2">
                    <img 
                        src='/icons/attach_file.svg' 
                        alt="Adjuntar archivo" 
                        className="w-6 h-6 mr-2"
                    />
                    <label className="text-sm font-medium text-gray-700">
                        Adjuntar archivo (opcional)
                    </label>
                </div>
                <input 
                    type="file"
                    onChange={handleFileChange}
                    multiple // Permitir múltiples archivos
                    className="w-full p-2 border rounded-md"
                />
                {files.length > 0 && (
                    <p className="text-sm text-gray-600 mt-2">
                        Archivos seleccionados: {files.map(file => file.name).join(', ')}
                    </p>
                )}
            </div>

            {/* Botones en la Parte Inferior */}
            <div className="crear-foro-button-container">
                <button 
                    onClick={handleSubmitQuestion}
                    disabled={isSubmitting || !title.trim() || !description.trim() || !token}
                    className="crear-foro-button"
                >
                    {isSubmitting ? 'Enviando...' : 'Enviar Publicación'}
                </button>
                
                <button 
                    onClick={() => navigate('/foro_usuario')} // Redirige a ForoUsuario
                    className="volver-button"
                >
                    Volver
                </button>
            </div>
        </div>
    );
};

export default CrearForo;