import React from 'react';
import { Link } from 'react-router-dom';

export function GestionarVuelos({ vuelos }) {
    return (
        <Link to='/EditarVuelos' className='roboto-bold link-login'>Editar</Link>
    );
}
