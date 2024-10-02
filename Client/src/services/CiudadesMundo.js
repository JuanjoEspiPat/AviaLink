import axios from 'axios';

const TOKEN_COUNTRIES = "https://www.universal-tutorial.com/api/getaccesstoken"
const COUNTRIES = "https://www.universal-tutorial.com/api/countries/"
const STATES = "https://www.universal-tutorial.com/api/states/" 
const CITIES = "https://www.universal-tutorial.com/api/cities/"

export const getToken= async () => {
    const CIUDADES_TOKEN = import.meta.env.VITE_CIUDADES_MUNDO;
    const requestOptions = {
        method: 'GET',
        headers: {
            "Accept": "application/json",
            "api-token": CIUDADES_TOKEN,
            "user-email": "juanespi241fotos@gmail.com"
        }
    };

    const response = await axios.get(TOKEN_COUNTRIES, requestOptions);
    return response.data.auth_token;
}

export const getCountries = async (token) => {
    const requestOptions = {
        method: 'GET',
        headers: {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/json"
        }
    };

    const response = await axios.get(COUNTRIES, requestOptions);
    console.log(response.data);
    return response.data;
}

export const getState = async (token, country) => {
    const requestOptions = {
        method: 'GET',
        headers: {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/json"
        }
    };
    const response = await axios.get(`${STATES}${country}`, requestOptions);
    return response.data;
}

export const getCities = async (token, state) => {
    const requestOptions = {
        method: 'GET',
        headers: {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/json"
        }
    };
    const response = await axios.get(`${CITIES}${state}`, requestOptions);
    return response.data;
}