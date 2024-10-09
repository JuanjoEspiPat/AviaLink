// UserContext.js
import { createContext, useEffect, useState } from "react";
import { fetchUser } from "../services/Api";

export const UserContext = createContext();

export const UserProvider = (props) => {
    const [token, setToken] = useState(localStorage.getItem("TokenAccess"));
    const [tipoUsuario, setTipoUsuario] = useState(null);
    const [userData, setUserData] = useState(null);

    const updateUserData = async () => {
        if (token) {
            console.log(userData);
            try {
                const response = await fetchUser(token);
                if (!response) {
                    setToken(null);
                    setTipoUsuario(null);
                    setUserData(null);
                    localStorage.removeItem("TokenAccess");
                } else {
                    setTipoUsuario(response.tipoUsuario);
                    setUserData(response);
                    localStorage.setItem("TokenAccess", token);
                }
            } catch (error) {
                console.error("Error fetching user data:", error);
                setToken(null);
                setTipoUsuario(null);
                setUserData(null);
                localStorage.removeItem("TokenAccess");
            }
        } else {
            setTipoUsuario(null);
            setUserData(null);
            localStorage.removeItem("TokenAccess");
        }
    };

    useEffect(() => {
        updateUserData();
    }, [token]);

    return (
        <UserContext.Provider value={{ token, setToken, tipoUsuario, setTipoUsuario, userData, updateUserData }}>
            {props.children}
        </UserContext.Provider>
    );
}