    import React, { useState, useEffect } from 'react';
    import { postDataWithToken, getDataWithToken } from '../services/Api';

    const AdminForumComponent = () => {
    const [forumMessages, setForumMessages] = useState([]);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [responseText, setResponseText] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Cargar mensajes al montar el componente
    useEffect(() => {
        fetchForumMessages();
    }, []);

    // Obtener todos los mensajes del foro
    const fetchForumMessages = async () => {
        try {
        const token = localStorage.getItem('authToken');
        const messages = await getDataWithToken('/api/foro/', token);
        setForumMessages(messages);
        } catch (error) {
        console.error('Error al cargar mensajes:', error);
        alert('No se pudieron cargar los mensajes');
        }
    };

    // Manejar selección de mensaje para responder
    const handleSelectMessage = (message) => {
        setSelectedMessage(message);
        setResponseText('');
    };

    // Enviar respuesta a un mensaje
    const handleSubmitResponse = async () => {
        if (!selectedMessage || !responseText.trim()) return;

        setIsLoading(true);
        try {
        const token = localStorage.getItem('authToken');
        
        // Enviar respuesta al mensaje específico
        await postDataWithToken(`/api/foro/${selectedMessage.id}/respuesta`, 
            { respuesta: responseText }, 
            token
        );

        // Actualizar lista de mensajes
        await fetchForumMessages();

        // Limpiar selección
        setSelectedMessage(null);
        setResponseText('');
        } catch (error) {
        console.error('Error al enviar respuesta:', error);
        alert('No se pudo enviar la respuesta');
        } finally {
        setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-4">
        <h2 className="text-2xl font-bold mb-4">Panel de Administración del Foro</h2>
        
        {/* Lista de mensajes */}
        <div className="grid md:grid-cols-2 gap-4">
            <div>
            <h3 className="text-xl font-semibold mb-3">Mensajes</h3>
            {forumMessages.length === 0 ? (
                <p className="text-gray-500">No hay mensajes</p>
            ) : (
                forumMessages.map((message) => (
                <div 
                    key={message.id}
                    onClick={() => handleSelectMessage(message)}
                    className={`border p-3 mb-3 rounded-md cursor-pointer 
                                ${selectedMessage?.id === message.id 
                                ? 'bg-blue-100 border-blue-500' 
                                : 'hover:bg-gray-50'}`}
                >
                    <p className="font-medium mb-2">{message.mensaje}</p>
                    <p className="text-sm text-gray-600">
                    Enviada: {new Date(message.fecha_creacion).toLocaleString()}
                    </p>
                </div>
                ))
            )}
            </div>

            {/* Panel de respuesta */}
            <div>
            <h3 className="text-xl font-semibold mb-3">Responder Mensaje</h3>
            {selectedMessage ? (
                <div>
                <div className="bg-gray-50 p-3 rounded-md mb-3">
                    <p className="font-medium">{selectedMessage.mensaje}</p>
                </div>
                <textarea 
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    placeholder="Escribe tu respuesta aquí"
                    className="w-full p-2 border rounded-md mb-3"
                    rows={6}
                />
                <button 
                    onClick={handleSubmitResponse}
                    disabled={isLoading || !responseText.trim()}
                    className="px-4 py-2 bg-green-500 text-white rounded-md 
                            hover:bg-green-600 disabled:bg-gray-300"
                >
                    {isLoading ? 'Enviando...' : 'Enviar Respuesta'}
                </button>
                </div>
            ) : (
                <p className="text-gray-500">Selecciona un mensaje para responder</p>
            )}
            </div>
        </div>
        </div>
    );
    };

    export default AdminForumComponent;