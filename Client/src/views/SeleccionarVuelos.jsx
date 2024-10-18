import React from "react";
import { Link, useLocation } from 'react-router-dom';
import VueloCard from "../components/VueloCard";
import "../styles/VueloCard.css";
import Grid from '@mui/material/Grid2';

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  return date.toLocaleDateString('en-US', options).replace(',', ',');
};

const SearchSummary = ({ busqueda }) => {
  const { ciudadOrigen, ciudadDestino, fechaIda, fechaVuelta } = busqueda;
  
  const getOriginText = () => ciudadOrigen || "cualquier ciudad";
  const getDestinationText = () => ciudadDestino || "cualquier ciudad";
  const getDepartureText = () => fechaIda ? ` - Ida: ${formatDate(fechaIda)}` : "";
  const getReturnText = () => fechaVuelta ? ` - Vuelta: ${formatDate(fechaVuelta)}` : "";

  let summaryText = `Salida de ${getOriginText()} a ${getDestinationText()}${getDepartureText()}${getReturnText()}`;

  return (
    <Grid className="div-seleccionar-vuelos" container rowSpacing={1} columnSpacing={1}>
        <Grid size={{ xs: 12, md: 8 }}>
            <p className='roboto-bold p-seleccionar-vuelos'>{summaryText}</p>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
            <Link to='/' className="button-seleccionar-vuelos button-submit roboto-bold">
                Volver a buscar
            </Link>
        </Grid>
    </Grid>
  );
};

const SeleccionarVuelos = () => {
  const location = useLocation();
  const { data, busqueda } = location.state || {};

  if (!data || data.length === 0) {
    return <p>No hay resultados disponibles</p>;
  }

  return (
    <div className="seleccionar-vuelos">
        <SearchSummary busqueda={busqueda} />
        {data.map((vuelo, index) => (
            <VueloCard key={index} vuelo={vuelo} busqueda={busqueda} />
        ))}
    </div>
  );
};

export default SeleccionarVuelos;