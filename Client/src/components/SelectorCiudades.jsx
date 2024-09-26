import React, { useEffect, useState } from 'react';
import { getCities } from '../services/CiudadesColombia';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import {InputsSelectsStyles } from '../styles/inputsSelects';

export default function SelectorCiudades({ setLugarNacimiento }) {
    const [cities, setCities] = useState([]);

    useEffect(() => { 
        getCities().then(data => {
            setCities(data.flatMap(depto => 
                depto.ciudades.map(ciudad => `${depto.departamento}, ${ciudad}`)));
        });
    }, []);

    return (
        <Autocomplete
            disablePortal
            sx={InputsSelectsStyles.boxSizing}
            options={cities}
            onChange={(event, newValue) => setLugarNacimiento(newValue)}  // Aquí actualizamos el lugar de nacimiento
            renderInput={(params) => <TextField sx={InputsSelectsStyles.textFlied} {...params} label="Lugar de nacimiento" required />}
        />
    );
}