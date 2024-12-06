import React, { useEffect, useState } from 'react';
import { Button, Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

import '../styles/CambioSilla.css';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Alertas from '../components/Alertas';
import { fetchData, putData } from '../services/Api';

// Estilos personalizados usando styled de MUI
const SeatBox = styled(Box)(({ status }) => ({
  width: '32px',
  height: '32px',
  margin: '4px',
  cursor: status === 'available' ? 'pointer' : 'default',
  borderRadius: '4px',
  backgroundColor: 
    status === 'available' ? '#4CAF50' : 
    status === 'selected' ? '#2196F3' : 
    status === 'reserved' ? '#f44336' :
    status === 'empty' ? '#FFFFFF':
    status === 'unavailable' ? '#FFB74D' :
    undefined,
  '&:hover': {
    backgroundColor: status === 'available' ? '#45a049' : undefined,
  },
}));

const LegendBox = styled(Box)({
  width: '16px',
  height: '16px',
  marginRight: '8px',
  borderRadius: '2px',
});

const SeatContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
});

const RowContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  flexWrap: 'nowrap',
  overflowX: 'auto',
  '&::-webkit-scrollbar': {
    height: '8px',
  },
  '&::-webkit-scrollbar-track': {
    backgroundColor: '#f1f1f1',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: '#888',
    borderRadius: '4px',
  },
});

const CambioSilla = () => {
  const [alerta, setAlerta] = useState("");
  const [alertaCambioSilla, setAlertaCambioSilla] = useState("");
  const [alertaIrCheckIn, setAlertaIrCheckIn] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const { idVuelo, tipoVuelo, clase, sillas, tipo_check_in, idTiquete} = location.state || {};

  if (!idVuelo || !tipoVuelo || !clase || !sillas || !tipo_check_in) {
    return <Navigate to="/" />;
  }

  const onClickAlerta = () => {
    setAlerta("")
  }

  const onConfirmAlertaIrCheckIn = () => {
    if (tipo_check_in === "rapido"){
      navigate('/check-in-rapido', { state: { idVuelo: idVuelo, clase: clase} });
    } else {
      navigate('/check-in', { state: { idVuelo: idVuelo, clase: clase} });
    }
  }

  const onCancelAlertaIrCheckIn = () => {
    setAlertaIrCheckIn("");
  }

  const actualizarAsiento = async () => {
    if (tipo_check_in === "rapido" && selectedSeats[0] !== sillas[0][1]){
      try {
        const data = {
          "idTiquete": idTiquete,
          "numeroAsiento": selectedSeats[0]
        }
        const response = await putData('/api/cambiar_silla', data);
        setAlertaCambioSilla("Silla actualizada correctamente");
      } catch (error) {
        console.log(error);
        if (error.response.data.detail === "El asiento ya ha sido seleccionado") {
          setAlertaCambioSilla("El asiento ya ha sido reservado, por favor seleccione otro asiento");
        } else {
          setAlertaCambioSilla("Error al actualizar la silla, por favor intente nuevamente");
        }
      }
    } else if (selectedSeats[0] === sillas[0][1]){
      setAlertaCambioSilla("Silla actualizada correctamente");
    }
  }

  const onClickAlertaCambioSilla = () => {
    if (alertaCambioSilla === "Silla actualizada correctamente"){
      if (tipo_check_in === "rapido"){
        navigate('/check-in-rapido', { state: { idVuelo: idVuelo, clase: clase} });
      } else {
        navigate('/check-in', { state: { idVuelo: idVuelo, clase: clase} });
      }
    } else {
      setAlertaCambioSilla("");
      obtenerAsientos();
    }
  }

  const [rows, setRows] = useState([]);
  const [mainSectionSeats, setMainSectionSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [reservedSeats, setReservedSeats] = useState([]);
  const [nonExistentSeats, setNonExistentSeats] = useState([]);
  const [unavailableSeats, setUnavailableSeats] = useState([]);
  const [asientosVuelo, setAsientosVuelo] = useState([]);

  const getSeatStatus = (seatNumber, row) => {
    const seatId = `${row}${seatNumber}`;
    
    if (row === 'number') return 'number';
    if (selectedSeats.includes(seatId)) return 'selected';
    if (reservedSeats.includes(seatId)) return 'reserved';
    if (nonExistentSeats.includes(seatId)) return 'empty';
    if (unavailableSeats.includes(seatId)) return 'unavailable';
    return 'available';
  };

  const obtenerAsientos = async () => {
    const response = await fetchData(`/api/asientos_vuelo?id_vuelo=${idVuelo}`);
    setAsientosVuelo(response);
  };

  useEffect(() => {
    try {
      obtenerAsientos();
    } catch (error) {
      console.error("Error al obtener los asientos del vuelo:", error);
    }
  }, [idVuelo]);

  useEffect(() => {
    if (asientosVuelo.length > 0) {
      const reservedSeatsFromApi = asientosVuelo
        .filter(asiento => 
          (asiento.estado === "Reservado" || asiento.estado === "Comprado") && 
          asiento.id.split('-')[1] !== sillas[0][1]
        )
        .map(asiento => {
          // Divide por el guión y toma la última parte
          return asiento.id.split('-')[1];
        });

      console.log(reservedSeatsFromApi);
      setReservedSeats(reservedSeatsFromApi);
    }
  }, [asientosVuelo, sillas]);


  useEffect(() => {
    if (tipoVuelo === 'Internacional') {
      setRows(['A', 'B', 'C', 'number', 'D', 'E', 'F', 'number', 'G', 'H', 'I']);
      setMainSectionSeats(Array.from({ length: 29 }, (_, i) => i + 1).reverse());
      setNonExistentSeats(['B6', 'C6', 'G6', 'H6', 'C28', 'C29', 'G28', 'G29']);

      if (clase === 'ClaseEconomica'){
        setUnavailableSeats(
          Array.from({ length: 14 }, (_, i) => i) // Filas 14 a 29
            .flatMap(row => 
              ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map(seat => `${seat}${row}`)
            )
        );
      } else if (clase === 'PrimeraClase'){
        setUnavailableSeats(
          Array.from({ length: 16 }, (_, i) => i + 14) // Filas 14 a 29
            .flatMap(row => 
              ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map(seat => `${seat}${row}`)
            )
        );
      }
    } else {
      setRows(['A', 'B', 'C', 'number', 'D', 'E', 'F']);
      setMainSectionSeats(Array.from({ length: 26 }, (_, i) => i + 1).reverse());
      setNonExistentSeats(['D1', 'E1', 'F1', 'C5', 'D5','C26']);
      if (clase === 'ClaseEconomica'){
        setUnavailableSeats(
          Array.from({ length: 6 }, (_, i) => i) // Filas 1 a 5
            .flatMap(row => 
              ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map(seat => `${seat}${row}`)
            )
        );
      } else if (clase === 'PrimeraClase'){
        setUnavailableSeats(
          Array.from({ length: 21}, (_, i) => i + 6) // Filas 6 a 26
            .flatMap(row => 
              ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map(seat => `${seat}${row}`)
            )
        );
      }
    }
  }, [tipoVuelo]);

  useEffect(() => {
    console.log(sillas);
    if (tipo_check_in === "rapido"){
      setSelectedSeats(prev => {
        if (prev.length >= sillas.length) {
          return prev;
        }
        return [...prev, sillas[0][1]];
      }
      );
    }
  }, [tipo_check_in, sillas]);

  const handleSeatClick = (seat) => {
    if (reservedSeats.includes(seat) || unavailableSeats.includes(seat) || nonExistentSeats.includes(seat)) return;
    
    setSelectedSeats(prev => {
      if (prev.includes(seat)) {
        return prev.filter(s => s !== seat);
      }
      if (prev.length >= sillas.length) {
        setAlerta("No puede seleccionar más asientos de los que tiene pasajeros");
        return prev;
      }
      return [...prev, seat];
    });
  };

  const renderSeat = (seatNumber, row) => {
    const status = getSeatStatus(seatNumber, row);
    const seatId = `${row}${seatNumber}`;
    
    if (status === 'number') {
      return (
        <Box
          key={seatId}
          sx={{
            width: '32px',
            height: '32px',
            margin: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.875rem'
          }}
        >
          <Typography variant="body2">{seatNumber}</Typography>
        </Box>
      );
    }

    return (
      <SeatBox
        key={seatId}
        status={status}
        onClick={() => handleSeatClick(seatId)}
      />
    );
  };

  return (
    <section className='section-cambio-silla'>
        <Box sx={{ 
          margin: '0 auto', 
          padding: '16px',
          backgroundImage:'url(/img/avion.png)',
          backgroundSize: '1300px 1100px',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: tipoVuelo === 'Internacional' 
          ? '0px -250px'
          : '0px -210px',
          backgroundSize: tipoVuelo === 'Internacional' 
          ? '1500px 1300px'   
          : '1300px 1100px',  // Original size for other classes
          backgroundPosition: tipoVuelo === 'Internacional'
          ? '0px -230px'      
          : '0px -210px',     // Original position for other classes
          paddingRight: tipoVuelo === 'Internacional'
          ? '300px'
          : '100px',
          '@media (max-width: 1200px)': {
            maxWidth: '100%', // Ajusta el ancho máximo para pantallas más pequeñas
            paddingRight: '16px', // Reduce el padding derecho
          }
        }}>
        <Typography variant="h6" sx={{ mb: 20 }}>
            Tiene {sillas.length} pasajero(s), puede cambiar la silla por alguna disponible:
        </Typography>
        
        <Box sx={{ display: 'flex',overflowX: 'auto', '@media (max-width: 1200px)': {
            maxWidth: '100%', // Ajusta el ancho máximo para pantallas más pequeñas
            paddingRight: '16px', // Reduce el padding derecho
          } }}>
            <RowContainer>
              {mainSectionSeats.map(number => (
                <SeatContainer key={`section-${number}`}>
                  {rows.map(row => renderSeat(number, row))}
                </SeatContainer>
              ))}
            </RowContainer>

            <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column',
            marginLeft: 1,
            justifyContent: 'space-around',
            py: 1
            }}>
            {rows.map(row => (
                <Typography 
                key={row} 
                sx={{ 
                    height: '32px', 
                    display: 'flex', 
                    alignItems: 'center',
                    margin:'0',
                    padding: '0',
                }}
                >
                {row === 'number' ? '' : row}
                </Typography>
            ))}
            </Box>
        </Box>

        <Box sx={{ 
            mt: 20, 
            display: 'flex', 
            gap: 4,
            flexWrap: 'wrap',
        }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <LegendBox sx={{ backgroundColor: '#2196F3' }} />
            <Typography>Asientos asignados a sus pasajeros</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <LegendBox sx={{ backgroundColor: '#f44336' }} />
            <Typography>Asiento asignado</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <LegendBox sx={{ backgroundColor: '#FFB74D' }} />
            <Typography>Asiento no disponible</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <LegendBox sx={{ backgroundColor: '#4CAF50' }} />
            <Typography>Asiento disponible</Typography>
            </Box>
        </Box>

        <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <button className='roboto-bold button-submit' onClick={() => navigate('/check-in')} >
              Volver
            </button>
            <button className='roboto-bold button-submit' onClick={() => setSelectedSeats([])}>
              Borrar asientos seleccionados
            </button>
            <button className='roboto-bold button-submit' onClick={() => actualizarAsiento()}>
              Actualizar silla
            </button>
            <button className='roboto-bold button-submit' onClick={() => setAlertaIrCheckIn("¿Está seguro que desea ir al check-in? \n Despues de realizar el check-in no podras cambiar de silla")}>
              Ir al check-in
            </button>
        </Box>
        </Box>
        {alerta !== "" && <Alertas mensaje={alerta} onClick={onClickAlerta}/>}
        {alertaIrCheckIn !== "" && <Alertas mensaje={alertaIrCheckIn} onConfirm={onConfirmAlertaIrCheckIn} onCancel={onCancelAlertaIrCheckIn}/>}
        {alertaCambioSilla !== "" && <Alertas mensaje={alertaCambioSilla} onClick={onClickAlertaCambioSilla}/>}
    </section>
  );
};

export default CambioSilla;