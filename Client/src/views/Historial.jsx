import { useContext, useEffect, useState } from "react";
import { getDataWithToken } from "../services/Api";
import { UserContext } from "../context/UserContext";
import { Alert } from "@mui/material";
import VueloCardHistorial from "../components/VueloCardHistorial";

const Historial = () => {
    const { token } = useContext(UserContext);
    const [historial, setHistorial] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tiquetes, setTiquetes] = useState([]);
    
    useEffect(() => {
        const fetchHistorial = async () => {
        try {
            const response = await getDataWithToken('/api/historial_compras', token);
            setHistorial(response);
            setLoading(false);
        } catch (error) {
            console.error(error);
        }
        };
        if (loading) fetchHistorial();

        const tiquetes = historial.reduce((acc, item) => {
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
        setTiquetes(Object.values(tiquetes));
    }, [historial]);
    
    return (
        <section className="section-carrito">
            <h1 className="title">Historial</h1>
            {tiquetes.length === 0 ? (
                <Alert variant="outlined" severity="error">No ha comprado ningún vuelo</Alert>
            ) : (
                tiquetes.map((tiquete, index) => (
                    <VueloCardHistorial key={index} tiquete={tiquete} />
                ))
            )}
        </section>
    );
    }
export default Historial;