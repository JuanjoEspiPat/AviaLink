import { createContext, useEffect, useState } from "react";
import { fetchUser } from "../services/Api";

export const UserContext = createContext();

export const UserProvider = (props) => {
    const [token, setToken] = useState(localStorage.getItem("TokenAccess"));
    const [tipoUsuario, setTipoUsuario] = useState(null);

    useEffect(() => {
        const fetchUserData = async () => {
            if (token) {
                try {
                    const response = await fetchUser(token);
                    if (!response) {
                        setToken(null);
                        setTipoUsuario(null);
                        localStorage.removeItem("TokenAccess");
                    } else {
                        setTipoUsuario(response.tipoUsuario);
                        localStorage.setItem("TokenAccess", token);
                    }
                } catch (error) {
                    console.error("Error fetching user data:", error);
                    setToken(null);
                    setTipoUsuario(null);
                    localStorage.removeItem("TokenAccess");
                }
            } else {
                setTipoUsuario(null);
                localStorage.removeItem("TokenAccess");
            }
        };

        fetchUserData();
    }, [token]);

    return (
        <UserContext.Provider value={{ token, setToken, tipoUsuario, setTipoUsuario }}>
            {props.children}
        </UserContext.Provider>
    );
}