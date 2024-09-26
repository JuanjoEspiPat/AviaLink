import React, { useEffect, useState } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { InputsSelectsStyles } from '../styles/inputsSelects';
import { getCities, getState, getCountries, getToken } from '../services/CiudadesMundo';

export default function SelectorCiudades({ setLugarNacimiento }) {
    const [token, setToken] = useState(null);
    const [dateToken, setDateToken] = useState(null);
    const [cities, setCities] = useState([]); 
    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [selectedState, setSelectedState] = useState(null);
    const [selectedCity, setSelectedCity] = useState(null);

    // Limpiar los estados y ciudades al cambiar el país seleccionado
    useEffect(() => {
        if (selectedCountry) {
            setStates([]);  // Limpia los estados
            setCities([]);   // Limpia las ciudades
            setSelectedState(null);  // Resetea el estado seleccionado
            setSelectedCity(null);   // Resetea la ciudad seleccionada
        }
    }, [selectedCountry]);

    // Limpiar las ciudades al cambiar el estado seleccionado
    useEffect(() => {
        if (selectedState) {
            setCities([]);   // Limpia las ciudades
            setSelectedCity(null);   // Resetea la ciudad seleccionada
        }
    }, [selectedState]);

    // Lógica para manejar el token y cargar los países, estados y ciudades
    useEffect(() => { 
        // Obtener un nuevo token si ha expirado
        if (dateToken === null || new Date().getTime() - dateToken > 86400000) {
            getToken().then(token => {
                setToken(token);
                setDateToken(new Date().getTime());
            });
        }

        // Obtener países si el token es válido y no se han cargado aún
        if (token && countries.length === 0) {
            getCountries(token).then(data => {
                setCountries(data.map(item => item.country_name));
            });
        }

        // Obtener estados cuando se selecciona un país
        if (selectedCountry && states.length === 0) {
            getState(token, selectedCountry).then(data => {
                setStates(data.map(item => item.state_name));
            });
        }

        // Obtener ciudades cuando se selecciona un estado
        if (selectedState && cities.length === 0) {
            getCities(token, selectedState).then(data => {
                if (data.length === 0) {
                    // Si no hay ciudades, usamos el estado como la única opción de ciudad
                    setCities([selectedState]);
                } else {
                    setCities(data.map(item => item.city_name));
                }
            });
        }
    }, [token, selectedCountry, selectedState, countries.length, states.length, cities.length]);

    // Este useEffect actualizará el lugar de nacimiento
    useEffect(() => {
        if (selectedCountry || selectedState || selectedCity) {
            // Concatenar País, Estado y Ciudad si están disponibles
            const lugar = `${selectedCountry || ''}, ${selectedState || ''}, ${selectedCity || ''}`.replace(/, ,/g, ',').trim();
            setLugarNacimiento(lugar);
        }
    }, [selectedCountry, selectedState, selectedCity, setLugarNacimiento]);

    return (
        <div>
            <Autocomplete
                disablePortal
                sx={InputsSelectsStyles.boxSizing}
                options={countries}
                value={selectedCountry}  // Mantenemos el valor del país
                onChange={(event, newValue) => {
                    setSelectedCountry(newValue);  // Cambiar país

                    if (newValue === null) {
                        // Si el valor del país es null (se limpió), también limpiamos estado y ciudad
                        setSelectedState(null);
                        setSelectedCity(null);
                    }
                }}
                renderInput={(params) => <TextField sx={InputsSelectsStyles.textFlied} {...params} label="Pais" required />}
            />

            <Autocomplete
                disablePortal
                sx={InputsSelectsStyles.boxSizing}
                options={states}
                value={selectedState}  // Mantenemos el valor del estado
                onChange={(event, newValue) => setSelectedState(newValue)}  // Cambiar estado
                renderInput={(params) => <TextField sx={InputsSelectsStyles.textFlied} {...params} label="Estado - Departamento" required />}
                disabled={!selectedCountry}  // Deshabilitar si no hay país seleccionado
            />

            <Autocomplete
                disablePortal
                sx={InputsSelectsStyles.boxSizing}
                options={cities}
                value={selectedCity}  // Mantenemos el valor de la ciudad
                onChange={(event, newValue) => setSelectedCity(newValue)}  // Cambiar ciudad
                renderInput={(params) => <TextField sx={InputsSelectsStyles.textFlied} {...params} label="Ciudad" required />}
                disabled={!selectedState}  // Deshabilitar si no hay estado seleccionado
            />
        </div>
    );
}
