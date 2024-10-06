import React, { useEffect, useState } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import { InputsSelectsStyles } from '../styles/inputsSelects';
import { getCities, getState, getCountries, getToken } from '../services/CiudadesMundo';

export default function SelectorCiudades({ setLugarNacimiento, lugarNacimiento = '', disabledSelector = false }) {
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
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        if (dateToken === null || new Date().getTime() - dateToken > 86400000) {
            getToken().then(token => {
                setToken(token);
                setDateToken(new Date().getTime());
            });
        }
    }, [dateToken]);

    useEffect(() => {
        if (token && countries.length === 0) {
            setLoadingCountries(true);
            getCountries(token).then(data => {
                setCountries(data.map(item => item.country_name));
                setLoadingCountries(false);
            });
        }
    }, [token, countries.length]);

    useEffect(() => {
        if (lugarNacimiento && initialLoad && countries.length > 0) {
            const [country, state, city] = lugarNacimiento.split(',').map(item => item.trim());
            setSelectedCountry(country);
            setSelectedState(state);
            setSelectedCity(city);
            setInitialLoad(false);
        }
    }, [lugarNacimiento, initialLoad, countries]);

    useEffect(() => {
        if (selectedCountry && token) {
            setLoadingStates(true);
            getState(token, selectedCountry).then(data => {
                setStates(data.map(item => item.state_name));
                setLoadingStates(false);
            });
        }
    }, [selectedCountry, token]);

    useEffect(() => {
        if (selectedState && token) {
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
    }, [selectedState, token]);

    useEffect(() => {
        if (selectedCountry || selectedState || selectedCity) {
            const lugar = `${selectedCountry || ''}, ${selectedState || ''}, ${selectedCity || ''}`.replace(/, ,/g, ',').trim();
            setLugarNacimiento(lugar);
        }
    }, [selectedCountry, selectedState, selectedCity, setLugarNacimiento]);

    const handleCountryChange = (event, newValue) => {
        setSelectedCountry(newValue);
        if (newValue === null || newValue !== selectedCountry) {
            setSelectedState(null);
            setSelectedCity(null);
            setStates([]);
            setCities([]);
        }
    };

    const handleStateChange = (event, newValue) => {
        setSelectedState(newValue);
        if (newValue === null || newValue !== selectedState) {
            setSelectedCity(null);
            setCities([]);
        }
    };

    return (
        <div className='container-selector'>
            <Autocomplete
                disabled={disabledSelector}
                disablePortal
                sx={InputsSelectsStyles.boxSizing}
                options={countries}
                value={selectedCountry}
                onChange={handleCountryChange}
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
                disabled={!selectedCountry || disabledSelector}
                disablePortal
                sx={InputsSelectsStyles.boxSizing}
                options={states}
                value={selectedState}
                onChange={handleStateChange}
                renderInput={(params) => (
                    <TextField
                        sx={InputsSelectsStyles.textFlied}
                        {...params}
                        label="Estado - Departamento"
                        required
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
                disabled={!selectedState || disabledSelector}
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