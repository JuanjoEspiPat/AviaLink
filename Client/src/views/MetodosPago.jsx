import { Link } from "react-router-dom";
import Grid from '@mui/material/Grid2';
import Cards from 'react-credit-cards-2';
import 'react-credit-cards-2/dist/es/styles-compiled.css';
import '../styles/MetodosPago.css';
import { useEffect, useState, useContext } from "react";
import { deleteDataWithToken, getDataWithToken } from "../services/Api";
import { UserContext } from "../context/UserContext";
import Alertas from "../components/Alertas";

const MetodosPago = () => {
    const { token } = useContext(UserContext);
    const [tarjetas, setTarjetas] = useState([]);
    const [focusedId, setFocusedId] = useState(null); // Maneja el 'focused' de cada tarjeta
    const [visibilidadId, setVisibilidadId] = useState(null); // Maneja la visibilidad de cada tarjeta
    const [tarjetaToDelete, setTarjetaToDelete] = useState(null);
    const [showDeleteAlert, setShowDeleteAlert] = useState(false);

    useEffect(() => {
        const fetchTarjetas = async () => {
            const response = await getDataWithToken(`/api/tarjetas`, token);
            if (response.length > 0) {
                setTarjetas(response);
            }
        };

        fetchTarjetas();
    }, []);

    // Filtramos tarjetas de crédito y débito
    const tarjetasCredito = tarjetas.filter(tarjeta => tarjeta.tipoTarjeta === "Credito");
    const tarjetasDebito = tarjetas.filter(tarjeta => tarjeta.tipoTarjeta === "Debito");

    // Función para manejar el enfoque (focused) al hacer clic
    const handleFocusChange = (id) => {
        setFocusedId(focusedId === id ? null : id); // Alterna entre enfocado y no enfocado
    };

    const handleVisibilityChange = (id) => {
        setVisibilidadId(visibilidadId === id ? null : id); // Alterna entre visible y no visible
    };

    const handleDelete = (tarjeta) => {
        setTarjetaToDelete(tarjeta);
        setShowDeleteAlert(true);
    };

    const confirmDelete = async () => {
        try {
          const response = await deleteDataWithToken(`/api/eliminar_tarjeta/{tarjeta_id}?numero_tarjeta=${tarjetaToDelete.numeroTarjeta}`, token);
          if (response) {
            setTarjetas(tarjetas.filter(tarjeta => tarjeta.id !== tarjetaToDelete.id));
          }
        } catch (error) {
          console.error("Error deleting data:", error);
        }
        setShowDeleteAlert(false);
      };

    const numeroTarjeta = (numero) => {
        const size = numero.length;
        const ocultar = size - 8;
        const ocultarNumero = numero.slice(0, ocultar);
        const primeraParte = numero.slice(0, 4);
        const ultimaParte = numero.slice(-4);
        const numeroFinal = primeraParte + ocultarNumero.replace(/\d/g, '*') + ultimaParte;
        return numeroFinal;
    }

    return (
        <section className="section-tarjeta">
            <h1 className="title">METODOS DE PAGO</h1>
            <Link to='/agregar_tarjeta' style={{width:'300px'}} className="button-submit">AGREGAR TARJETA</Link>
            <Grid container spacing={2}>
                {/* Columna de tarjetas de crédito */}
                <Grid size={{ xs: 12, md: 6 }} className="tarjetas">
                    {tarjetasCredito.length > 0 && <h2 className="titulo-tipo">Credito</h2>}
                    {tarjetasCredito.map((tarjeta) => (
                        <div key={tarjeta.id}  className="container-card">
                            <div onClick={() => handleFocusChange(tarjeta.id)}>
                                <Cards
                                    number={visibilidadId === tarjeta.id ? tarjeta.numeroTarjeta : numeroTarjeta(tarjeta.numeroTarjeta)}
                                    expiry={tarjeta.fechaVencimiento.slice(2, 7).replace('-', '/')}
                                    cvc={tarjeta.codigoSeguridad}
                                    name={tarjeta.nombreTitular}
                                    focused={focusedId === tarjeta.id ? 'cvc' : ''}
                                    locale={{ valid: 'VÁLIDO HASTA' }}
                                    preview={true}
                                />
                            </div>
                            <div className="options-pagos">
                                <p className="roboto-bold titulo-pagos">Cupo</p>
                                <p className="roboto-medium valor-pagos">${tarjeta.cupo.toLocaleString()}</p>
                                <div className='acciones-vuelo'>
                                    <button 
                                        type="button"
                                        onClick={() => handleVisibilityChange(tarjeta.id)}
                                        className={`roboto-bold button-vuelo-opcion ${visibilidadId === tarjeta.id ? 'button-submit' : 'btn-cancel button-submit'}`}
                                    >
                                        {visibilidadId === tarjeta.id ?  <img src="icons/visibility.svg" alt="ver" />: <img src="icons/visibility_off.svg" alt="oclutar" />}
                                    </button>
                                    <Link to={`/editar_tarjeta?id=${tarjeta.id}`} className="roboto-bold button-vuelo-opcion btn-cancel button-submit">
                                        <img src="icons/edit.svg" alt="editar" />
                                    </Link>
                                    <button 
                                        type="button"
                                        onClick={() => handleDelete(tarjeta)}
                                        className="roboto-bold button-vuelo-opcion button-submit"
                                    >
                                        <img src="icons/trash.svg" alt="borrar" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </Grid>

                {/* Columna de tarjetas de débito */}
                <Grid size={{ xs: 12, md:6}} className="tarjetas">
                    {tarjetasDebito.length > 0 && <h2 className="titulo-tipo">Debito</h2>}
                    {tarjetasDebito.map((tarjeta) => (
                        <div key={tarjeta.id} className="container-card">
                            <div  onClick={() => handleFocusChange(tarjeta.id)}>
                                <Cards
                                    number={visibilidadId === tarjeta.id ? tarjeta.numeroTarjeta : numeroTarjeta(tarjeta.numeroTarjeta)}
                                    expiry={tarjeta.fechaVencimiento.slice(2, 7).replace('-', '/')}
                                    cvc={tarjeta.codigoSeguridad}
                                    name={tarjeta.nombreTitular}
                                    focused={focusedId === tarjeta.id ? 'cvc' : ''}
                                    locale={{ valid: 'VÁLIDO HASTA' }}
                                />
                            </div>
                            <div className="options-pagos">
                                <p className="roboto-bold titulo-pagos">Saldo</p>
                                <p className="roboto-medium valor-pagos">${tarjeta.saldo.toLocaleString()}</p>
                                <div className='acciones-vuelo'>
                                    <button 
                                        type="button"
                                        onClick={() => handleVisibilityChange(tarjeta.id)}
                                        className={`roboto-bold button-vuelo-opcion ${visibilidadId === tarjeta.id ? 'button-submit' : 'btn-cancel button-submit'}`}
                                    >
                                        {visibilidadId === tarjeta.id ?  <img src="icons/visibility.svg" alt="ver" />: <img src="icons/visibility_off.svg" alt="oclutar" />}
                                    </button>
                                    <Link to={`/editar_tarjeta?id=${tarjeta.id}`} className="roboto-bold button-vuelo-opcion btn-cancel button-submit">
                                        <img src="icons/edit.svg" alt="editar" />
                                    </Link>
                                    <button 
                                        type="button"
                                        onClick={() => handleDelete(tarjeta)}
                                        className="roboto-bold button-vuelo-opcion button-submit"
                                    >
                                        <img src="icons/trash.svg" alt="borrar" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </Grid>
            </Grid>
            {showDeleteAlert && (
                <Alertas
                mensaje={`¿Estás seguro de que quieres eliminar la tarjeta terminada en ${tarjetaToDelete.numeroTarjeta.slice(-4)}?`}
                onConfirm={confirmDelete}
                onCancel={() => setShowDeleteAlert(false)}
                />
            )}
        </section>
    );
};

export default MetodosPago;
