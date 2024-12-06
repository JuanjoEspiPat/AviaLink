import React, { useEffect, useState } from 'react';
import { Button, Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

import '../styles/CambioSilla.css';
import { useLocation, useNavigate } from 'react-router-dom';
import Alertas from '../components/Alertas';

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
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [alerta, setAlerta] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const { idVuelo, clase, sillas, tipo_check_in} = location.state || {};

  if (!idVuelo || !clase || !sillas || !tipo_check_in) {
    return <Navigate to="/" />;
  }

  const onClickAlerta = () => {
    setAlerta("")
}

  const rows = ['A', 'B', 'C', 'number', 'D', 'E', 'F', 'number', 'G', 'H', 'I'];
  const mainSectionSeats = Array.from({ length: 29 }, (_, i) => i + 1).reverse();
  
  const [reservedSeats] = useState(['A15', 'B15', 'C16']);
  const [nonExistentSeats] =  useState(['B6', 'C6', 'G6', 'H6', 'C28', 'C29', 'G28', 'G29']);
  const [unavailableSeats] = useState(
    Array.from({ length: 16 }, (_, i) => i + 14) // Filas 14 a 29
      .flatMap(row => 
        ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map(seat => `${seat}${row}`)
      )
  );

  const getSeatStatus = (seatNumber, row) => {
    const seatId = `${row}${seatNumber}`;
    
    if (row === 'number') return 'number';
    if (selectedSeats.includes(seatId)) return 'selected';
    if (reservedSeats.includes(seatId)) return 'reserved';
    if (nonExistentSeats.includes(seatId)) return 'empty';
    if (unavailableSeats.includes(seatId)) return 'unavailable';
    return 'available';
  };

  useEffect(() => {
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
        <Box sx={{ maxWidth: '1200px', margin: '0 auto', padding: '16px'}}>
        <Typography variant="h6" sx={{ mb: 20 }}>
            Tiene {sillas.length} pasajero(s), puede cambiar la silla por alguna disponible:
        </Typography>
        
        <Box sx={{ display: 'flex' }}>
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
                    marginLeft: '8px'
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
            <Typography>Asiento que ya ha sido reservado</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <LegendBox sx={{ backgroundColor: '#FFB74D' }} />
            <Typography>Asiento no disponible para reservar</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <LegendBox sx={{ backgroundColor: '#4CAF50' }} />
            <Typography>Asiento disponible para reservar</Typography>
            </Box>
        </Box>

        <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button 
            variant="contained" 
            sx={{ 
                backgroundColor: '#1a237e',
                '&:hover': { backgroundColor: '#0d47a1' }
            }}
            onClick={() => setSelectedSeats([])}
            >
            Cancelar
            </Button>
            <Button 
            variant="contained" 
            sx={{ 
                backgroundColor: '#d32f2f',
                '&:hover': { backgroundColor: '#c62828' }
            }}
            onClick={() => alert('Asientos actualizados: ' + selectedSeats.join(', '))}
            >
            Actualizar
            </Button>
        </Box>
        </Box>
        {alerta !== "" && <Alertas mensaje={alerta} onClick={onClickAlerta}/>}
    </section>
  );
};

export default CambioSilla;