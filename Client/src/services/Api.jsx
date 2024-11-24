import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000';

export const fetchData  = async (url) => {
    try {
        const response = await axios.get(`${API_URL}${url}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching data:", error);
        throw error;
    }
};

export const postData = async (url, data) => {
    try {
        const response = await axios.post(`${API_URL}${url}`, data);
        return response.data;
    } catch (error) {
        console.error("Error posting data:", error);
        throw error;
    }
    
}

export const putData = async (url, data) => {
    try {
        const response = await axios.put(`${API_URL}${url}`, data);
        return response.data;
    } catch (error) {
        console.error("Error putting data:", error);
        throw error;
    }
}

export const deleteData = async (url) => {
    try {
        const response = await axios.delete(`${API_URL}${url}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting data:", error);
        throw error;
    }
}

export const postDataWithToken = async (url, data, token) => {
    try {
        const response = await axios.post(`${API_URL}${url}`, data, {
            headers: {
                "Authorization": "Bearer " + token,
            }
        });
        return response.data;
    } catch (error) {
        console.error("Error posting data with token:", error);
        throw error;
    }
}

export const getDataWithToken = async (url, token) => {
    try {
        const response = await axios.get(`${API_URL}${url}`, {
            headers: {
                "Authorization": "Bearer " + token,
            }
        });
        return response.data;
    } catch (error) {
        console.error("Error getting data with token:", error);
        throw error;
    }
}

export const putDataWithToken = async (url, data, token) => {
    try {
        const response = await axios.put(`${API_URL}${url}`, data, {
            headers: {
                "Authorization": "Bearer " + token,
            }
        });
        return response.data;
    } catch (error) {
        console.error("Error putting data with token:", error);
        throw error;
    }
}

export const deleteDataWithToken = async (url, token) => {
    try {
        const response = await axios.delete(`${API_URL}${url}`, {
            headers: {
                "Authorization": "Bearer " + token,
            }
        });
        return response.data;
    } catch (error) {
        console.error("Error deleting data with token:", error);
        throw error;
    }
}

export  const login = async (data) => {
    const form = new FormData();
    form.append('username', data.nombreUsuario);
    form.append('password', data.contrasena);

    try {
        const response = await axios.post(`${API_URL}/api/token`, form);
        return response;
    } catch (error) {
        throw error;
    }
};

export const fetchUser = async (token) => {
    const requestOptions = {
        method: 'GET',
        headers: {
            "Content-Type": "application/json",
            'Authorization': "Bearer " + token,
        }
    };

    const response = await fetch(`${API_URL}/api/usuario/yo`, requestOptions);
    if (response.ok) {
        const data = await response.json();
        return data;
    } else {
        return false;
    }
};

export const getUser = async(id) => {
    try {
        const response = await axios.get(`${API_URL}/api/usuarios/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error getting user:", error);
        throw error;
    }
}

export const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('imagen', file);
    try {
        const response = await axios.post(`${API_URL}/api/upload/`, formData);
        return response.data;
    } catch (error) {
        console.error("Error uploading file:", error);
        throw error;
    }
};

export const deleteImage = async(id) => {
    try {
        const response = await axios.delete(`${API_URL}/api/borrar_imagen/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error uploading file:", error);
        throw error;
    }
}

export const getVuelo = async(id) => {
    try {
        const response = await axios.get(`${API_URL}/api/vuelo/${id}`);
        return response.data;
    } catch (error) {
        console.error("Error getting user:", error);
        throw error;
    }
}

export const fetchCodigoVuelo = async () => {
    try {
        const response = await fetch(`${API_URL}/api/generar_codigo`); // Cambia esto por tu endpoint
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error al obtener el código de vuelo:", error);
    }
};


export const fetchTiempoVuelo = async (origen, destino) => {
    try{
        const response = await fetch(`${API_URL}/api/tiempo-vuelo?origen=${encodeURIComponent(origen)}&destino=${encodeURIComponent(destino)}`); // Cambia esto por tu endpoint
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error al obtener el tiempo de vuelo:", error);
    }
}

export const fetchBuscarVuelos = async (formData) => {
    try {
        const response = await fetch(`${API_URL}/api/buscar_vuelos`, {
            method: 'POST', 
            headers: {
                'Content-Type': 'application/json', 
            },
            body: JSON.stringify({
                ciudadOrigen: formData.ciudadOrigen,
                ciudadDestino: formData.ciudadDestino,
                fecha_ida: formData.fechaIda,
                tipo_trayecto: formData.tipoTrayecto,
                tipo_precio: formData.tipoPrecio,
                fecha_vuelta: formData.fechaVuelta,
                num_pasajeros: formData.numPasajeros,
                precio_min: formData.precioMin,
                precio_max: formData.precioMax
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Error al buscar vuelos');
        }

        const result = await response.json();
        return result;
    } catch (error) {
        console.error("Error al buscar vuelos:", error);
        throw error; 
    }
};


export const fetchCancelarVuelo = async (id, razon) => {
    try {
        const response = await fetch(`${API_URL}/api/cancelar_vuelo?idVuelo=${id}&motivo=${encodeURIComponent(razon)}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Error al cancelar vuelo');
        }

        const result = await response.json();
        return result;

    } catch (error) {
        console.error("Error al cancelar vuelo:", error);
        throw error;
    }
}

export const suscribirseCanalNoticias = async (correo_enviado) => {
    try {
        const response = await fetch(`${API_URL}/api/suscribirse_noticias?correo=${encodeURIComponent(correo_enviado)}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Error al suscribirse al canal de noticias');
        }

        const result = await response.json();
        return result;

    } catch (error) {
        console.error("Error al suscribirse al canal de noticias", error.message || error);
        throw error;
    }
};


export const obtenerPrecioTiquete = async (id) => {
    try {
        const response = await fetch(`${API_URL}/api/precio_tiquete?id_tiquete=${id}`); 
        return response;
    } catch (error) {
        console.error("Error al obtener el precio del tiquete:", error);
        throw error;
    }
}