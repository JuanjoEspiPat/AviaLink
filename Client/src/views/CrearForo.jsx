import React, { useState, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { postDataWithToken } from '../services/Api';
import { useNavigate } from 'react-router-dom';
import '../styles/CrearForo.css'

const CrearForo = () => {
    const { token } = useContext(UserContext);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState(null);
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

            // Prepare form data for file upload
            const formData = new FormData();
            formData.append('titulo', title);
            formData.append('mensaje', description);
            if (file) {
                formData.append('archivo', file);
            }

            // Send the forum post
            await postDataWithToken('/api/foro/', formData, token);

            navigate('/foro_usuario'); 
        } catch (error) {
            console.error('Error al enviar la pregunta:', error);
            alert('No se pudo enviar la pregunta');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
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
                    className="w-full p-2 border rounded-md"
                />
                {file && (
                    <p className="text-sm text-gray-600 mt-2">
                        Archivo seleccionado: {file.name}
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