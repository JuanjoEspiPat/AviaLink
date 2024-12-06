import { useContext, useState } from 'react';
import '../styles/CheckIn.css';
import '../styles/ReservarVuelo.css';
import { UserContext } from '../context/UserContext';
import Alertas from '../components/Alertas';
import { postData } from '../services/Api';
import VueloCard from '../components/VueloCard';
import VueloCardCheckIn from '../components/VueloCardCheckIn';
import { useNavigate } from 'react-router-dom';


const CheckIn = () => {
    const { token, tipoUsuario } = useContext(UserContext);
    const [checkIn, setCheckIn] = useState("");
    const [alerta, setAlerta] = useState("");
    const [error, setError] = useState("");
    const [vuelos, setVuelos] = useState([]);
    const [alertaCambioSilla, setAlertaCambioSilla] = useState("");
    const [silla, setSilla] = useState("");
    const navigate = useNavigate();
    const documento_regex = /^[0-9]+$/;
    const [formData, setFormData] = useState({
        tipo: "",
        valor: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

        if (formData.tipo === "" && name === "valor") {
            setError("Seleccione el tipo de busqueda");
        } else if (value === "" && name === "valor") {
            setError("Debe ingresar el documento o código de reserva");
        } else if ((formData.tipo === "documento" || value === "documento") && (value.length < 6 || value.length > 10 || !documento_regex.test(value))) {
            setError("Documento de identidad no valido");
        } else if ((formData.tipo === "codigo" || value === "codigo") && formData.valor.length > 0 && !documento_regex.test(value)) {
            setError("Código de reserva no valido");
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
        setError("");
        setCheckIn(tipoCheckIn);
    }

    const onClickAlerta = () => {
        setAlerta("")
    }

    const handleSubmitRapido = (e) => {
        e.preventDefault();

        if (formData.tipo === "" || formData.valor === "") {
            setError("Debe completar todos los campos");
            return;
        }
        if (error !== "") {
            return;
        }
        const data = {
            "idTiquete": 0,
            "documentoPasajero": "",
        }

        if (formData.tipo === "codigo") {
            data.idTiquete = formData.valor;
        } else {
            data.documentoPasajero = formData.valor;
        }

        SubmitRapido(data);
    }

    const SubmitRapido = async (data) => {
        try {
            const response = await postData('/api/vuelo_tiquete', data);
            setVuelos([response]);
        } catch (error) {
            if (error.response) {
                setError(error.response.data.detail);
            } else {
            setError("Error al realizar el check-in. Por favor, intenta nuevamente.");
            }
        }
    }

    const obtenerSilla = async () => {
        try {
            const data = {
                "idTiquete": 0,
                "documentoPasajero": "",
            }
    
            if (formData.tipo === "codigo") {
                data.idTiquete = formData.valor;
            } else {
                data.documentoPasajero = formData.valor;
            }
            const response = await postData('/api/verificar_cambio_silla', data);
            setSilla(response);
            return response;
        } catch (error) {
            if (error.response) {
                setError(error.response.data.detail);
            } else {
            setError("Error al realizar el check-in. Por favor, intenta nuevamente.");
            }
            return false;
        }
    }

    const handleCheckInRapido  = async ()  => {
        /*Esperar a obtener silla*/
        const sillass= await obtenerSilla();
        setSilla([sillass]);
        if (sillass) {
            setAlertaCambioSilla("¿Desea cambiar de silla? Este solo se puede realizar una vez y antes de completar el check-in");
        } else {
            navigate('/check-in-rapido', { state: { idVuelo: vuelos[0][0].id, clase: vuelos[0][1]} });
        }
    }

    const onConfirmCambioSilla = () => {
        console.log(vuelos[0][0].tipoVuelo)
        if (formData.tipo === "codigo") {
            navigate('/cambio_silla', { state: { idVuelo: vuelos[0][0].id, tipoVuelo:vuelos[0][0].tipoVuelo, clase: vuelos[0][1], sillas:silla, tipo_check_in:'rapido', idTiquete:formData.valor} });
        }
    }

    const onCancelCambioSilla = () => {
        navigate('/check-in-rapido', { state: { idVuelo: vuelos[0][0].id, clase: vuelos[0][1]} });
    }
    return (
        <section className="section-check-in">
            {checkIn === "" ? (
            <>
                <h1 className="title">Modalidad de Check-in</h1>
                <div className="container-check-in">
                    <button className="roboto-bold button-submit" onClick={() => seleccionarTipoCheckIn("rapida")}>
                        Rápida
                    </button>
                    <button className="roboto-bold button-submit"   onClick={() => seleccionarTipoCheckIn("identificacion")}>
                        Identificación del sistema
                    </button>
                </div>
            </>
            ) : checkIn === "rapida" ? (
            <>
                <h1 className="title">Check-in Rápido</h1>
                <form className="pasajero-form" onSubmit={handleSubmitRapido}>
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
                            placeholder="Ingrese el campo" 
                            onChange={handleChange}
                        />
                        <button className='roboto-bold button-submit' type="submit"> Buscar</button>
                    </div> 
                </form>
                {error !== "" && <p className="roboto-bold error-message">{error}</p>}
                {vuelos.length > 0 && (
                    <div className="container-vuelos">
                        {vuelos.map((vuelo) => (
                            <div key={vuelo.id}>
                                <VueloCardCheckIn vuelo={vuelo[0]} onCheckIn={handleCheckInRapido} disponible={vuelo[2]} />
                            </div>
                        ))}
                    </div>
                )}
                <button style={{width:'200px'}} className="roboto-bold button-submit" onClick={() => setCheckIn("")}>
                    Volver
                </button>
            </>
            ) : (
            <>
                <h1 className="title">Check-in por Identificación</h1>
                <button style={{width:'100px'}} className="roboto-bold button-submit" onClick={() => setCheckIn("")}>
                    Volver
                </button>
            </>
            )}
            {alerta !== "" && <Alertas mensaje={alerta} onClick={onClickAlerta}/>}
            {alertaCambioSilla !== "" && <Alertas mensaje={alertaCambioSilla} onConfirm={onConfirmCambioSilla} onCancel={onCancelCambioSilla}/>}
        </section>
    )
}

export default CheckIn;