import { useContext, useEffect, useState } from "react";
import { UserContext } from "../context/UserContext";
import RegistroAdmin from "./RegistroAdmin";
import { fetchData } from "../services/Api";
import { useNavigate } from "react-router-dom";

const MainAdmin = () => {
    const { tipoUsuario, userData, updateUserData} = useContext(UserContext);
    const [registroCompleto, setRegistroCompleto] = useState(true);
    const navigate = useNavigate();
    useEffect(() => {
        const verificarRegistroCompleto = async () => {
            const response = await fetchData(`/api/administrador/verificar_registro?id_usuario=${userData.idUsuario}`);
            if (response.mensaje === "Aún no has completado tu registro") {
                setRegistroCompleto(false);
            } else {
                setRegistroCompleto(true); 
            }
        };
    
        verificarRegistroCompleto();
    }, [userData]);

    useEffect(() => {
        updateUserData();
    }, [registroCompleto]);

    return (
        <section>
            {
                registroCompleto ? (
                    navigate('/gestion_vuelos')
                ) : (
                    <RegistroAdmin />
                )
            }
        </section>
    );
}

export default MainAdmin;