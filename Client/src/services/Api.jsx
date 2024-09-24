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
