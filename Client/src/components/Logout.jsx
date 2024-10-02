import { useContext, useEffect } from "react";
import { UserContext } from "../context/UserContext";
import { useNavigate } from "react-router-dom";

const Logout = () => {
    const [token, setToken] = useContext(UserContext);
    const navigate = useNavigate();
    useEffect(() => {
        setToken(null);
        navigate('/');
    }, []);
}

export default Logout;