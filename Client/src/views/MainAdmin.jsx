import { useContext, useEffect } from "react";
import { UserContext } from "../context/UserContext";
import RegistroAdmin from "./RegistroAdmin";

const MainAdmin = () => {
    const { tipoUsuario, userData} = useContext(UserContext);

    useEffect(() => {
        console.log(userData);
    }, []);
    return (
        <section>
            {
            userData.nombre === null ? (
                <div>
                    <h1>Bienvenido {userData.nombre}</h1>
                </div>
            ) : (
                <RegistroAdmin/>
            )
        }
        </section>
    );
    }

export default MainAdmin;