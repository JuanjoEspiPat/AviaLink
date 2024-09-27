import React, { useEffect, useState } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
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
    const [loadingCountries, setLoadingCountries] = useState(false);
    const [loadingStates, setLoadingStates] = useState(false);
    const [loadingCities, setLoadingCities] = useState(false);

    // Limpiar los estados y ciudades al cambiar el país seleccionado
    useEffect(() => {
        if (selectedCountry) {
            setStates([]);  
            setCities([]);   
            setSelectedState(null);  
            setSelectedCity(null);   
        }
    }, [selectedCountry]);

    // Limpiar las ciudades al cambiar el estado seleccionado
    useEffect(() => {
        if (selectedState) {
            setCities([]);   
            setSelectedCity(null);   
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
            setLoadingCountries(true);
            getCountries(token).then(data => {
                setCountries(data.map(item => item.country_name));
                setLoadingCountries(false);
            });
        }

        // Obtener estados cuando se selecciona un país
        if (selectedCountry && states.length === 0) {
            setLoadingStates(true);
            getState(token, selectedCountry).then(data => {
                setStates(data.map(item => item.state_name));
                setLoadingStates(false);
            });
        }

        // Obtener ciudades cuando se selecciona un estado
        if (selectedState && cities.length === 0) {
            setLoadingCities(true);
            getCities(token, selectedState).then(data => {
                if (data.length === 0) {
                    setCities([selectedState]);
                } else {
                    setCities(data.map(item => item.city_name));
                }
                setLoadingCities(false);
            });
        }
    }, [token, selectedCountry, selectedState, countries.length, states.length, cities.length]);

    // Este useEffect actualizará el lugar de nacimiento
    useEffect(() => {
        if (selectedCountry || selectedState || selectedCity) {
            const lugar = `${selectedCountry || ''}, ${selectedState || ''}, ${selectedCity || ''}`.replace(/, ,/g, ',').trim();
            setLugarNacimiento(lugar);
        }
    }, [selectedCountry, selectedState, selectedCity, setLugarNacimiento]);

    return (
        <div className='container-selector'>
            <Autocomplete
                disablePortal
                sx={InputsSelectsStyles.boxSizing}
                options={countries}
                value={selectedCountry} 
                onChange={(event, newValue) => {
                    setSelectedCountry(newValue);
                    if (newValue === null) {
                        setSelectedState(null);
                        setSelectedCity(null);
                    }
                }}
                renderInput={(params) => (
                    <TextField
                        sx={InputsSelectsStyles.textFlied}
                        {...params}
                        label="País"
                        required
                        InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                                <React.Fragment>
                                    {loadingCountries ? <CircularProgress color="inherit" size={20} /> : null}
                                    {params.InputProps.endAdornment}
                                </React.Fragment>
                            ),
                        }}
                    />
                )}
            />

            <Autocomplete
                disablePortal
                sx={InputsSelectsStyles.boxSizing}
                options={states}
                value={selectedState}  
                onChange={(event, newValue) => setSelectedState(newValue)}  
                renderInput={(params) => (
                    <TextField
                        sx={InputsSelectsStyles.textFlied}
                        {...params}
                        label="Estado - Departamento"
                        required
                        disabled={!selectedCountry} 
                        InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                                <React.Fragment>
                                    {loadingStates ? <CircularProgress color="inherit" size={20} /> : null}
                                    {params.InputProps.endAdornment}
                                </React.Fragment>
                            ),
                        }}
                    />
                )}
            />

            <Autocomplete
                disablePortal
                sx={InputsSelectsStyles.boxSizing}
                options={cities}
                value={selectedCity}  
                onChange={(event, newValue) => setSelectedCity(newValue)}  
                renderInput={(params) => (
                    <TextField
                        sx={InputsSelectsStyles.textFlied}
                        {...params}
                        label="Ciudad"
                        required
                        disabled={!selectedState} 
                        InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                                <React.Fragment>
                                    {loadingCities ? <CircularProgress color="inherit" size={20} /> : null}
                                    {params.InputProps.endAdornment}
                                </React.Fragment>
                            ),
                        }}
                    />
                )}
            />
        </div>
    );
}
