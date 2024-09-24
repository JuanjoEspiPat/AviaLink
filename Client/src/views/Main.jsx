import { useEffect, useState } from "react";
import { fetchData } from "../services/Api";

const Main = () => {
    const [message, setMessage] = useState("Loading...");
    
    const getWelcomeMessage = async () => {
        const data = await fetchData("/api");
        setMessage(data.message);
    }

    useEffect(() => {
        getWelcomeMessage();
    }, []);

    return (
        <div>
        <h1>Main</h1>
        <p>{message}</p>
        </div>
    );
}

export default Main;