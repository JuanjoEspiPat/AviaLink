import { createContext, useEffect, useState } from "react";
import { fetchUser } from "../services/Api";

export const UserContext = createContext();

export const UserProvider = (props) => {
    const [token, setToken] = useState(localStorage.getItem("TokenAccess"));
    const [tipoUsuario, setTipoUsuario] = useState(null);


    const getTipoUsuario = async () => {
        const userResponse = fetchUser(token);
        if (!userResponse) {
            setTipoUsuario(null);
        } else {
            setTipoUsuario(userResponse.tipoUsuario);
        }
    };

    useEffect(() => {
        fetchUser(token).then((response) => {
            if (!response) {
                setToken(null);
            } else {
                setToken(token);
                getTipoUsuario();
            }
            localStorage.setItem("TokenAccess", token);
        });
    }, []);
    
    return (
        <UserContext.Provider value={[ token, setToken ]}>
            <div>{props.children}</div>
        </UserContext.Provider>
    );
}

