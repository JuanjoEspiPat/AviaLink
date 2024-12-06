import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import { styled } from '@mui/material/styles';
import { useState, useEffect, useRef, useContext } from "react";
import { Link, useNavigate } from 'react-router-dom';
import { fetchData, getDataWithToken } from "../services/Api";
import '../styles/Noticias.css';
import PromoCard from '../components/PromoCard';
import Alertas from '../components/Alertas';
import { UserContext } from "../context/UserContext";

const Noticias = () => {
    const [vuelosPromocionados, setVuelosPromocionados] = useState([]);
    const [vuelosProgramados, setVuelosProgramados] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const containerPromosRef = useRef(null); 
    const listaVuelosRef = useRef(null); 
    const { token } = useContext(UserContext);
    const [success, setSuccess] = useState("");
    const [bloquearSuscripcion, setBloquearSuscripcion] = useState(false);
    const [selectedVuelo, setSelectedVuelo] = useState(null);
    const [listaVuelosSeleccionados, setListaVuelosSeleccionados] = useState([]);
    const [redirect, setRedirect] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchVuelos = async () => {
            try {
                const response = await fetchData(`/api/vuelos_promocionados`);
                const response2 = await fetchData(`/api/vuelos_programados`);
                setVuelosPromocionados(response);
                setVuelosProgramados(response2);
            } catch (error) {
                console.error("Error fetching vuelos programados:", error);
                setVuelosPromocionados([]);
                setVuelosProgramados([]);
            }
        };
    
        fetchVuelos();
    }, []);

    // Efecto para ajustar la altura del contenedor de promociones
    useEffect(() => {
        if (listaVuelosRef.current && containerPromosRef.current) {
            const height = listaVuelosRef.current.clientHeight; // Obtener altura del contenedor de vuelos
            const buttonsHeight = listaVuelosRef.current.querySelector('.botones').clientHeight; // Obtener altura real de los botones
            containerPromosRef.current.style.maxHeight = `${height - buttonsHeight}px`; // Establecer altura máxima en el contenedor de promociones
        }
    }, [vuelosProgramados]); // Ejecutar cuando cambian los vuelos programados

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(+event.target.value);
        setPage(0);
    };

    const handleSelectVuelo = (vuelo) => {
        setListaVuelosSeleccionados([]);
        setSelectedVuelo(vuelo); 
        const result = vuelo[0];
        setListaVuelosSeleccionados(prevLista => [...prevLista, result]);
        console.log("Vuelo seleccionado:", vuelo); 
    };

    const handleSuscribirse = async () => {
        try {
            const response = await getDataWithToken(`/api/suscribirse_noticias`, token);
            setSuccess(response.detail);
        } catch (error) {
            console.error("Error al suscribirse a noticias:", error);
            setSuccess("No estás registrado para recibir noticias");
        }
    };

    useEffect(() => {
        const verificarSuscripcion = async () => {
            try {
                const response = await getDataWithToken(`/api/verificar_suscripcion`, token);
                if (response.detail === "Estás suscrito al canal de noticias") {
                    setBloquearSuscripcion(true);
                } 
            } catch (error) {
                console.error("Error al verificar suscripción:", error);
            }
        };
        
        verificarSuscripcion();
    }, [token]);

    useEffect(() => {
        const handleNavigate = (result, buscado) => {
            navigate('/seleccionar_vuelo', { state: { data: result, busqueda: buscado } });
        };

        if (redirect) {
            const busqueda = {
                "ciudadOrigen": selectedVuelo[0].ciudadOrigen,
                "ciudadDestino": selectedVuelo[0].ciudadDestino,
                "fechaIda": null,
                "tipoTrayecto": null,
                "tipoPrecio": selectedVuelo[1] === "ClaseEconomica" ? "Clase económica" : "Primera clase",
                "fechaVuelta": null,
                "numPasajeros": null,
                "precio_min": null,
                "precio_max": null
            };
            
            handleNavigate(listaVuelosSeleccionados, busqueda);
        }
    }, [redirect, selectedVuelo]);

    const StyledTableCell = styled(TableCell)(({ theme }) => ({
        [`&.${tableCellClasses.head}`]: {
            backgroundColor: theme.palette.common.black,
            color: theme.palette.common.white,
        },
        [`&.${tableCellClasses.body}`]: {
            fontSize: 14,
        },
    }));

    return (
        <div className='noticias'>
            <div className='lista-vuelos' ref={listaVuelosRef}>
                <h1 className='titulo1'>Vuelos programados</h1>
                <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                    <TableContainer sx={{ maxHeight: 440 }}>
                        <Table stickyHeader aria-label="sticky table">
                            <TableHead>
                                <TableRow>
                                    <StyledTableCell>Código del Vuelo</StyledTableCell>
                                    <StyledTableCell>Origen</StyledTableCell>
                                    <StyledTableCell>Destino</StyledTableCell>
                                    <StyledTableCell>Fecha</StyledTableCell>
                                    <StyledTableCell>Hora</StyledTableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {vuelosProgramados.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((vuelo, index) => (
                                    <TableRow key={index}>
                                        <StyledTableCell>{vuelo.id}</StyledTableCell>
                                        <StyledTableCell>{vuelo.ciudadOrigen}</StyledTableCell>
                                        <StyledTableCell>{vuelo.ciudadDestino}</StyledTableCell>
                                        <StyledTableCell>{vuelo.fecha}</StyledTableCell>
                                        <StyledTableCell>{vuelo.hora}</StyledTableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination
                        rowsPerPageOptions={[10, 25, 100]}
                        component="div"
                        count={vuelosProgramados.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </Paper>
                <div className='botones'>
                    <button className='boton-foro'>
                        <Link to="/foro_usuario" className='link-foro'><p className='roboto-bold'>Foro</p></Link>
                    </button>
                    <button className={`boton-susb ${bloquearSuscripcion ? 'bloqueado' : ''}`}  
                            onClick={handleSuscribirse} disabled={bloquearSuscripcion}
                    >
                        <p className='roboto-bold'>Suscribirse a noticias</p>
                    </button>
                </div>
            </div>
            <div className='promos'>
                <h1 className='titulo1'>Promos</h1>
                <div className="container-promos" ref={containerPromosRef}> 
                    {vuelosPromocionados.length > 0 ? (
                        vuelosPromocionados.map((vuelo, index) => (
                            <PromoCard key={index} vuelo={vuelo} onSelect={handleSelectVuelo}
                                    isSelected={selectedVuelo && selectedVuelo[0].id === vuelo[0].id && selectedVuelo[1] === vuelo[1]}  
                                    />
                        ))
                    ) : (
                        <p>No hay vuelos con promoción</p>
                    )}
                </div>
            </div>
            {success !== "" && (
                <Alertas 
                    mensaje={success} 
                    onClose={() => setSuccess("")} 
                />
            )}
            {selectedVuelo && (
                <Alertas 
                    mensaje={`Has seleccionado el vuelo con origen ${selectedVuelo[0].ciudadOrigen} y destino ${selectedVuelo[0].ciudadDestino}, con clase ${(selectedVuelo[1] === "ClaseEconomica" ? "Económica" : "Primera Clase")}`} 
                    onConfirm={() => setRedirect(true)}
                    onCancel={() => {
                        setSelectedVuelo(null);
                        setRedirect(false);
                    }}
                />
            )}
        </div>
    );
};

export default Noticias;