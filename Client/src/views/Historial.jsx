import { useContext, useEffect, useState } from "react";
import { getDataWithToken } from "../services/Api";
import { UserContext } from "../context/UserContext";
import { Alert } from "@mui/material";
import VueloCardHistorial from "../components/VueloCardHistorial";

const Historial = () => {
    const { token } = useContext(UserContext);
    const [historialRealizados, setHistorialRealizados] = useState([]);
    const [historialPorRealizar, setHistorialPorRealizar] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tiquetesPorCompletar, setTiquetes] = useState([]);
    const [tiquetesCompletados, setTiquetesCompletados] = useState([]);
    
    useEffect(() => {
        const fetchHistorial = async () => {
        try {
            const response = await getDataWithToken('/api/historial_compras', token);
            setHistorialRealizados(response[0]);
            setHistorialPorRealizar(response[1]);
            setLoading(false);
        } catch (error) {
            console.error(error);
        }
        };
        if (loading) fetchHistorial();

        const tiquetesPorCompletar = historialPorRealizar.reduce((acc, item) => {
            const { vuelo_id, clase, precio } = item;
            const key = `${vuelo_id}-${clase}`;
            if (acc[key]) {
                acc[key].cantidad += 1;
                acc[key].precio += precio;
            } else {
                acc[key] = {
                    vuelo_id,
                    clase,
                    cantidad: 1,
                    precio
                };
            }
            return acc;
        }, {});
        setTiquetes(Object.values(tiquetesPorCompletar));


        const tiquetesCompletados = historialRealizados.reduce((acc, item) => {
            const { vuelo_id, clase, precio } = item;
            const key = `${vuelo_id}-${clase}`;
            if (acc[key]) {
                acc[key].cantidad += 1;
                acc[key].precio += precio;
            } else {
                acc[key] = {
                    vuelo_id,
                    clase,
                    cantidad: 1,
                    precio
                };
            }
            return acc;
        }, {});
        setTiquetesCompletados(Object.values(tiquetesCompletados));
    }, [loading]);
    
    return (
        <>
            <section className="section-carrito">
                <h1 className="title">Vuelos por realizar</h1>
                {tiquetesPorCompletar.length === 0 ? (
                    <Alert variant="outlined" severity="error">No ha comprado ningún vuelo actualmente</Alert>
                ) : (
                    tiquetesPorCompletar.map((tiquete, index) => (
                        <VueloCardHistorial key={index} tiquete={tiquete} tipo={true} />
                    ))
                )}
            </section>
            <section className="section-carrito">
                <h1 className="title">Vuelos realizados</h1>
                {tiquetesCompletados.length === 0 ? (
                    <Alert variant="outlined" severity="error">No ha comprado ningún vuelo anteriormente</Alert>
                ) : (
                    tiquetesCompletados.map((tiquete, index) => (
                        <VueloCardHistorial key={index} tiquete={tiquete} tipo={false} />
                    ))
                )}
            </section>
        </>
    );
    }
export default Historial;