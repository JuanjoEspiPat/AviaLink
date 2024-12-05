import { useContext, useState } from 'react';
import '../styles/CheckIn.css';
import '../styles/ReservarVuelo.css';
import { UserContext } from '../context/UserContext';
import Alertas from '../components/Alertas';


const CheckIn = () => {
    const { token, tipoUsuario } = useContext(UserContext);
    const [checkIn, setCheckIn] = useState("");
    const [alerta, setAlerta] = useState("");
    const [error, setError] = useState("");

    const documento_regex = /^[0-9]+$/;
    const [formData, setFormData] = useState({
        tipo: "",
        valor: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        
        if (formData.tipo === "") {
            setError("Seleccione el tipo de busqueda");
        }
        else if (value === "" && name === "valor") {
            setError("Debe ingresar el documento o código de reserva");
        } else if (name === "valor" && formData.tipo === "documento" && (value.length < 6 || value.length > 10 || !documento_regex.test(value))) {
            setError("Documento de identidad no valido");
        } else {
            setError("");
        }
    };

    const seleccionarTipoCheckIn = (tipoCheckIn) => {
        if (tipoCheckIn === "identificacion") {
            if (tipoUsuario != "Cliente") {
                setAlerta("Para realizar el check-in por identificación del sistema, debes haber iniciado sesión");
                return;
            }
        }
        setCheckIn(tipoCheckIn);
    }

    const onClickAlerta = () => {
        setAlerta("")
    }


    return (
        <section className="section-check-in">
            {checkIn === "" ? (
            <>
                <h1 className="title">Modalidad de Check-in</h1>
                <div className="pasajero-form">
                    <div className="roboto-bold field-group">
                        <select
                            name="tipo"
                            onChange={handleChange}
                        >
                            <option value="">Seleccione el tipo de busqueda</option>
                            <option value="codigo">Codigo de reserva</option>
                            <option value="documento">Numero de documento</option>
                        </select>
                        <input type="text" 
                            name="valor"
                            placeholder="Ingrese el dato" 
                            onChange={handleChange}
                        />
                    </div>
                </div>
                {error !== "" && <p className="roboto-bold error-message">{error}</p>}
                <div className="container-check-in">
                    <button className="roboto-bold button-submit" onClick={() => seleccionarTipoCheckIn("rapida")}>
                        Rápida
                    </button>
                    <button className="roboto-bold button-submit"   onClick={() => seleccionarTipoCheckIn("identificacion")}>
                        Identificación del sistema
                    </button>
                </div>
            </>
            ) : (
            <>
                <h1 className="title">
                    {checkIn === "rapida"
                        ? "Check-in Rápido"
                        : "Check-in por Identificación"}
                </h1>

                <button style={{width:'100px'}} className="roboto-bold button-submit" onClick={() => setCheckIn("")}>
                    Volver
                </button>
            </>
            )}
            {alerta !== "" && <Alertas mensaje={alerta} onClick={onClickAlerta}/>}
        </section>
    )
}

export default CheckIn;