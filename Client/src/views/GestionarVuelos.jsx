import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import { styled } from '@mui/material/styles';
import { Link } from 'react-router-dom';
import Alertas from '../components/Alertas';
import { useEffect, useState } from 'react';
import { fetchData } from '../services/Api';

import '../styles/GestionarVuelos.css';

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
  { id: 'opciones', label: 'Opciones', minWidth: 100 },
];



export default function GestionarVuelos() {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [showDeleteAlert, setShowDeleteAlert] = useState(false);
    const [vueloToDelete, setVueloToDelete] = useState(null);
    const [vuelos, setVuelos] = useState([]);

    useEffect(() => {
        const fetchVuelos = async () => {
            const response = await fetchData('/api/lista_vuelos');
            setVuelos(response);
        };
        fetchVuelos();
    }, []);

    const rows = vuelos.map(vuelo => ({
        codigo: vuelo.id,
        origen: vuelo.ciudadOrigen,
        destino: vuelo.ciudadDestino,
        fecha: vuelo.fecha,
        trayecto: vuelo.tipoVuelo,
        precio_eco: vuelo.costoClaseEconomica,
        precio_pri: vuelo.costoPrimeraClase,
        opciones: (
          <div className='acciones-vuelo'>
            <Link to={`/editar_vuelos?id=${vuelo.id}`} className="roboto-bold button-vuelo-opcion btn-cancel button-submit">
              <img src="icons/edit.svg" alt="editar" />
            </Link>
            <button 
              type="button"
              onClick={() => handleDelete(vuelo.id)}
              className="roboto-bold button-vuelo-opcion button-submit"
            >
              <img src="icons/trash.svg" alt="borrar" />
            </button>
          </div>
        )
      }));

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(+event.target.value);
        setPage(0);
    };

    const handleDelete = (idVuelo) => {
        setVueloToDelete(idVuelo);
        setShowDeleteAlert(true);
    };

    const confirmDelete = async () => {
        console.log('Vuelo a cancelar', vueloToDelete);
      };

    return (
        <section className="section-gestion-vuelos">
            <h1 className="title">GESTOR DE VUELOS</h1>
            <div className="container-gestion-vuelos">
                <Link to="/crear_vuelos" className="roboto-bold btn-admin btn-cancel button-submit">CREAR VUELO <img src="icons/add.svg" alt="Crear" /></Link>
                <h2 className='title'>Listado de vuelos</h2>
            </div>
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
                <TablePagination
                    rowsPerPageOptions={[10, 25, 100]}
                    labelRowsPerPage='Vuelos por página'
                    component="div"
                    count={rows.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </Paper>
            {showDeleteAlert && (
            <Alertas
                mensaje={`¿Estás seguro de que quieres cancelar el vuelo ${vueloToDelete}?`}
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteAlert(false)}
            />
            )}
        </section>
    );
    }
