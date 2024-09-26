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

export const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    console.log(formData.get('file'));  // Verifica que el archivo está presente

    try {
        const response = await axios.post(`${API_URL}/api/upload/`, formData);
        return response.data;
    } catch (error) {
        console.error("Error uploading file:", error);
        throw error;
    }
};