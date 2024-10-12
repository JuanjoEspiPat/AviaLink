import axios from 'axios';

// URL de la API de TravelTime
const TRAVEL_TIME_API_URL = "https://api.traveltimeapp.com/v4/time-filter"; 

// Función para obtener el token
export const getTravelTimeToken = async () => {
    const apiKey = import.meta.env.VITE_TRAVEL_TIME_KEY;
    const requestOptions = {
        method: 'POST',
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "X-Api-Key": apiKey
        }
    };

    const response = await axios.get(TRAVEL_TIME_API_URL, requestOptions);
    return response.data.token; // Asegúrate de que la API devuelva un token
}

// Función para buscar el tiempo de viaje
export const searchTravelTime = async (token, locations, arrivalSearches) => {
    const requestBody = {
        locations,
        arrival_searches: arrivalSearches
    };

    const requestOptions = {
        method: 'POST',
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": `Bearer ${token}`
        },
        data: requestBody,
    };

    const response = await axios.post(TRAVEL_TIME_API_URL, requestOptions);
    return response.data.results; // Retorna los resultados de la búsqueda
}

// Función para procesar los resultados
export const processTravelTimeResults = (results) => {
    return results.map(result => ({
        searchId: result.search_id,
        locations: result.locations.map(location => ({
            id: location.id,
            travelTime: location.properties.travel_time,
            fares: location.properties.fares.tickets_total
        })),
        unreachable: result.unreachable
    }));
}

// Ejemplo de uso de las funciones
const runTravelTimeExample = async () => {
    try {
        const token = await getTravelTimeToken();

        const locations = [
            { id: "London center", coords: { lat: 51.508930, lng: -0.131387 } },
            { id: "Hyde Park", coords: { lat: 51.508824, lng: -0.167093 } },
            { id: "ZSL London Zoo", coords: { lat: 51.536067, lng: -0.153596 } }
        ];

        const arrivalSearches = {
            many_to_one: [
                {
                    id: "arrive-at many-to-one search example",
                    departure_location_ids: ["Hyde Park", "ZSL London Zoo"],
                    arrival_location_id: "London center",
                    travel_time: 1900,
                    arrival_time_period: "weekday_morning",
                    properties: ["travel_time", "fares"],
                    transportation: { type: "public_transport" }
                }
            ],
            one_to_many: [
                {
                    id: "arrive-at one-to-many search example",
                    departure_location_id: "London center",
                    arrival_location_ids: ["Hyde Park", "ZSL London Zoo"],
                    travel_time: 1900,
                    arrival_time_period: "weekday_morning",
                    properties: ["travel_time", "fares"],
                    transportation: { type: "public_transport" }
                }
            ]
        };

        const results = await searchTravelTime(token, locations, arrivalSearches);
        const processedResults = processTravelTimeResults(results);
        console.log("Processed Travel Time Results:", processedResults);
    } catch (error) {
        console.error("Error during TravelTime API request:", error);
    }
}

// Ejecuta el ejemplo
runTravelTimeExample();
