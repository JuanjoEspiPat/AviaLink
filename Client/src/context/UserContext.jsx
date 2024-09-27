import { createContext, useEffect, useState } from "react";
import { fetchUser } from "../services/Api";

export const UserContext = createContext();

export const UserProvider = (props) => {
    const [token, setToken] = useState(localStorage.getItem("TokenAccess"));

    useEffect(() => {
        fetchUser(token).then((response) => {
            if (!response) {
                console.log("Token expired");
                setToken(null);
            } else {
                setToken(token);
            }
            localStorage.setItem("TokenAccess", token);
        });
    }, [token]);
    
    return (
        <UserContext.Provider value={[ token, setToken ]}>
            <div>{props.children}</div>
        </UserContext.Provider>
    );
}

