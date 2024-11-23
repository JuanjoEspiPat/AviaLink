import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import { styled } from '@mui/material/styles';
import { Link, Navigate } from 'react-router-dom';
import Alertas from '../components/Alertas';
import { useEffect, useState } from 'react';
import { fetchCancelarVuelo, fetchData } from '../services/Api';

import '../styles/CancelarVuelo.css';
import "../styles/CrearAdmin.css";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        backgroundColor: 'var(--color5)',
        color: theme.palette.common.white,
        fontSize: 20,
        fontWeight: 'bold',
    },
    [`&.${tableCellClasses.body}`]: {
        backgroundColor: 'var(--color3)',
        fontSize: 18,
    },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {
        backgroundColor: theme.palette.action.hover,
    },
    // hide last border
    '&:last-child td, &:last-child th': {
        border: 0,
    },
}));

const columns = [
    { id: 'codigo', label: 'Codigo', minWidth: 170 },
  { id: 'origen', label: 'Origen', minWidth: 100 },
  { id: 'destino', label: 'Destino', minWidth: 100 },
  { id: 'fecha', label: 'Fecha', minWidth: 100 },
  { id: 'trayecto', label: 'Tipo de trayecto', minWidth: 100 },
  {
    id: 'precio_eco',
    label: 'Precio Económico',
    minWidth: 170,
    format: (value) => new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0, // Opcional: Para no mostrar decimales
      }).format(value),
  },
  {
    id: 'precio_pri',
    label: 'Precio Primera Clase',
    minWidth: 170,
    format: (value) => new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0, // Opcional: Para no mostrar decimales
      }).format(value),
  },
];



export default function CancelarVuelo() {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [showDeleteAlert, setShowDeleteAlert] = useState(false);
    const [vueloToDelete, setVueloToDelete] = useState(null);
    const [vuelos, setVuelos] = useState([]);
    const [razonCancelacion, setRazonCancelacion] = useState('');
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [redirect, setRedirect] = useState(false);
    const [loading, setLoading] = useState(false);

    const id = new URLSearchParams(location.search).get('id');

    useEffect(() => {
        const fetchVuelos = async () => {
            const response = await fetchData(`/api/vuelo/${id}`);
            setVuelos([response]);
        };
        fetchVuelos();
    }, []);

    const rows = vuelos.map(vuelo => ({
        codigo: vuelo.vuelo.id,
        origen: vuelo.vuelo.ciudadOrigen,
        destino: vuelo.vuelo.ciudadDestino,
        fecha: vuelo.vuelo.fecha,
        trayecto: vuelo.vuelo.tipoVuelo,
        precio_eco: vuelo.vuelo.costoClaseEconomica,
        precio_pri: vuelo.vuelo.costoPrimeraClase,
      }));

    const handleDelete = (idVuelo) => {
        setVueloToDelete(idVuelo);
        setShowDeleteAlert(true);
    };

    const handleRazonChange = (event) => {
        setRazonCancelacion(event.target.value);
    };

    const confirmDelete = async () => {
        try {
            setLoading(true);
            const response = await fetchCancelarVuelo(id, razonCancelacion);
            setShowSuccessAlert(true); 
            setShowDeleteAlert(false);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false); // Ocultar el círculo de carga
        }
    };

    if (redirect) {
        return <Navigate to="/gestion_vuelos" replace />; 
    }

    return (
        <section className="section-cancelar-vuelo">
            <h1 className="title">CANCELAR VUELO</h1>
            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                <TableContainer sx={{ maxHeight: 600 }}>
                    <Table stickyHeader aria-label="sticky table">
                    <TableHead>
                        <TableRow>
                        {columns.map((column) => (
                            <StyledTableCell
                            key={column.id}
                            align={column.align}
                            style={{ minWidth: column.minWidth }}
                            >
                            {column.label}
                            </StyledTableCell>
                        ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((row) => {
                            return (
                            <StyledTableRow hover role="checkbox" tabIndex={-1} key={row.code}>
                                {columns.map((column) => {
                                const value = row[column.id];
                                return (
                                    <StyledTableCell key={column.id} align={column.align}>
                                    {column.format && typeof value === 'number'
                                        ? column.format(value)
                                        : value}
                                    </StyledTableCell>
                                );
                                })}
                            </StyledTableRow>
                            );
                        })}
                    </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
            <div className="container-cancelar-vuelo">
                <h2 className='title'>RAZÓN DE CANCELACIÓN</h2>
                <textarea className="textarea-cancel" placeholder="Escribe aquí la razón de la cancelación"  value={razonCancelacion} onChange={handleRazonChange}/>
                <div style={{display:'flex', flexDirection:'row'}}>
                    <div className="container-options" style={{flexDirection: 'row'}}>
                        <Link to="/gestion_vuelos" className='roboto-bold btn-left btn-cancel button-submit'>VOLVER</Link>
                        <button type="submit" className="roboto-bold button-submit" onClick={() => handleDelete(id)}>CANCELAR VUELO</button>
                    </div>
                    {loading && <div className="loading-circle" style={{marginLeft: '3%'}}></div>}
                </div>
            </div>
            {showDeleteAlert && (
            <Alertas
                mensaje={`¿Estás seguro de que quieres cancelar el vuelo ${vueloToDelete}?`}
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteAlert(false)}
            />
            )}
            {showSuccessAlert && (
                <Alertas
                    mensaje="Vuelo cancelado correctamente"
                    onConfirm={() => {
                        setShowSuccessAlert(false); 
                        setRedirect(true);
                    }}
                />
            )}
        </section>
    );
}