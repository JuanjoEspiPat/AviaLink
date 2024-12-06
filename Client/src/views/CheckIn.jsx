import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import { getDataWithToken, postData } from '../services/Api';
import Alertas from '../components/Alertas';
import VueloCard from '../components/VueloCard';
import VueloCardCheckIn from '../components/VueloCardCheckIn';
import '../styles/CheckIn.css';
import '../styles/ReservarVuelo.css';

const CheckIn = () => {
    const { token, tipoUsuario } = useContext(UserContext);
    const navigate = useNavigate();

    // State Management
    const [checkIn, setCheckIn] = useState("");
    const [alerta, setAlerta] = useState("");
    const [error, setError] = useState("");
    const [vuelos, setVuelos] = useState([]);
    const [tiquetesVuelosIdentificacion, setVuelosIdentificacion] = useState([]);
    const [alertaCambioSilla, setAlertaCambioSilla] = useState("");
    const [silla, setSilla] = useState("");
    const [indexVuelo, setIndexVuelo] = useState(0);
    const [formData, setFormData] = useState({
        tipo: "",
        valor: "",
    });

    //obtener historial de vuelos
    useEffect(() => {
        const obtenerVuelos = async () => {
            try {
                const response = await getDataWithToken('/api/tiquetes_usuario', token);
                //Filtar response para que solo quede idvueo y clase de vuelo unicos, pero con toda la info
                const unique = response.filter((item, index, self) => index === self.findIndex((t) => (t.vuelo_id === item.vuelo_id && t.clase === item.clase)));
                console.log(unique);
                setVuelosIdentificacion(unique);

            } catch (error) {
                console.log(error);
            }
        };
        if (checkIn === "identificacion") {
            obtenerVuelos();
        }
    }, [checkIn]);
    // Regular Expressions
    const documento_regex = /^[0-9]+$/;

    // Event Handlers
    const handleChange = (e) => {
        setVuelos([]);
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        validateInput(name, value);
    };

    const validateInput = (name, value) => {
        if (formData.tipo=== "" && name === "valor") {
            setError("Seleccione el tipo de busqueda");
        } else if (value === "" && name === "valor" && formData.tipo !== "") {
            setError("Debe ingresar el documento o código de reserva");
        } else if (formData.tipo === "documento" && name === "valor" && (value.length < 6 || value.length > 10 || !documento_regex.test(value))){
            setError("Documento de identidad no valido");
        } else if (formData.tipo === "codigo" && name === "valor" && (value.length < 0 || !documento_regex.test(value))){
            setError("Código de reserva no valido");
        } else {
            setError("");
        }
    };

    const seleccionarTipoCheckIn = (tipoCheckIn) => {
        if (tipoCheckIn === "identificacion" && tipoUsuario !== "Cliente") {
            setAlerta("Para realizar el check-in por identificación del sistema, debes haber iniciado sesión");
            return;
        }
        setError("");
        setCheckIn(tipoCheckIn);
    };

    const handleSubmitRapido = async (e) => {
        e.preventDefault();

        if (formData.tipo === "" || formData.valor === "") {
            setError("Debe completar todos los campos");
            return;
        }
        if (error !== "") return;

        const data = {
            idTiquete: formData.tipo === "codigo" ? formData.valor : 0,
            documentoPasajero: formData.tipo === "documento" ? formData.valor : "",
        };

        await SubmitRapido(data);
    };

    const SubmitRapido = async (data) => {
        try {
            const response = await postData('/api/vuelo_tiquete', data);
            if (formData.tipo === "codigo") {
                setVuelos([response]);
            } else {
                setVuelos(response);
            }
        } catch (error) {
            setError(error.response?.data.detail || "Error al realizar el check-in. Por favor, intenta nuevamente.");
        }
    };

    const obtenerSilla = async () => {
        try {
            const data = {
                idTiquete: formData.tipo === "codigo" ? formData.valor : 0,
                documentoPasajero: formData.tipo === "documento" ? formData.valor : "",
            };
            
            const response = await postData('/api/verificar_cambio_silla', data);
            setSilla(response);
            return response;
        } catch (error) {
            setError(error.response?.data.detail || "Error al realizar el check-in. Por favor, intenta nuevamente.");
            return false;
        }
    };

    const handleCheckInRapido = async (index=0) => {
        setIndexVuelo(index);
        console.log(index);
        const sillass = await obtenerSilla();
        setSilla([sillass]);
        
        if (sillass) {
            setAlertaCambioSilla("¿Desea cambiar de silla? Este solo se puede realizar una vez y antes de completar el check-in");
        } else {
            navigate('/check-in-rapido', { state: { idVuelo: vuelos[0][0].id, clase: vuelos[0][1] } });
        }
    };

    const actualizarSilla = async (indexVuelo) => {
        const data_new = {
            idTiquete: vuelos[3][indexVuelo] ,
            documentoPasajero: "",
        };
        console.log(vuelos[3][indexVuelo] )
        const response_new = await postData('/api/verificar_cambio_silla', data_new);
        console.log(response_new);
        setSilla(response_new);
        return response_new;
    };
    const onConfirmCambioSilla = async () => {
        if (formData.tipo === "codigo") {
            navigate('/cambio_silla', { 
                state: { 
                    idVuelo: vuelos[0][0].id, 
                    tipoVuelo: vuelos[0][0].tipoVuelo, 
                    clase: vuelos[0][1], 
                    sillas: silla, 
                    tipo_check_in: 'rapido', 
                    idTiquete: formData.valor 
                } 
            });
        } else {
            const silla_new = await actualizarSilla(indexVuelo);
            console.log(silla_new);
            navigate('/cambio_silla', { 
                state: { 
                    idVuelo: vuelos[0][indexVuelo].id, 
                    tipoVuelo: vuelos[0][indexVuelo].tipoVuelo, 
                    clase: vuelos[1][indexVuelo], 
                    sillas: [silla_new], 
                    tipo_check_in: 'rapido', 
                    idTiquete: vuelos[3][indexVuelo] 
                } 
            });
        }
    };

    const onCancelCambioSilla = () => {

        if (formData.tipo === "codigo") {
            navigate('/check-in-rapido', { state: { idVuelo: vuelos[0][0].id, clase: vuelos[0][1] } });
        } else {
            navigate('/check-in-rapido', { state: { idVuelo: vuelos[0][indexVuelo].id, clase: vuelos[1][indexVuelo] } });
        }
    };


    const renderTipoCheckIn = () => {
        switch (checkIn) {
            case "":
                return (
                    <>
                        <h1 className="title">Modalidad de Check-in</h1>
                        <div className="container-check-in">
                            <button className="roboto-bold button-submit" onClick={() => seleccionarTipoCheckIn("rapida")}>
                                Rápida
                            </button>
                            {/*
                            <button className="roboto-bold button-submit" onClick={() => seleccionarTipoCheckIn("identificacion")}>
                                Identificación del sistema
                            </button>
                            */}
                        </div>
                    </>
                );
            case "rapida":
                return (
                    <>
                        <h1 className="title">Check-in Rápido</h1>
                        <form className="pasajero-form" onSubmit={handleSubmitRapido}>
                            <div className="roboto-bold field-group">
                                <select name="tipo" onChange={handleChange}>
                                    <option value="">Seleccione el tipo de busqueda</option>
                                    <option value="codigo">Codigo de reserva</option>
                                    <option value="documento">Numero de documento</option>
                                </select>
                                <input 
                                    type="text" 
                                    name="valor"
                                    placeholder="Ingrese el campo" 
                                    onChange={handleChange}
                                />
                                <button className='roboto-bold button-submit' type="submit">
                                    Buscar
                                </button>
                            </div> 
                        </form>
                        {error && <p className="roboto-bold error-message">{error}</p>}
                        {vuelos.length > 0 && (
                            <div className="container-vuelos">
                                {
                                formData.tipo === "codigo" 
                                    ? vuelos.map((vuelo) => (
                                        <div key={vuelo[0].id}>
                                            <VueloCardCheckIn 
                                                vuelo={vuelo[0]} 
                                                onCheckIn={handleCheckInRapido} 
                                                disponible={vuelo[2]} 
                                            />
                                        </div>
                                    ))
                                    : (vuelos[0].map((vuelo, index) => (
                                        <div key={vuelo.id}>
                                            <VueloCardCheckIn 
                                                vuelo={vuelo} 
                                                onCheckIn={() => handleCheckInRapido(index)} 
                                                disponible={vuelos[2][index]} 
                                            />
                                        </div>
                                    )))
                                }
                            </div>
                        )}
                        <button 
                            style={{width:'200px'}} 
                            className="roboto-bold button-submit" 
                            onClick={() => setCheckIn("")}
                        >
                            Volver
                        </button>
                    </>
                );
            case "identificacion":
                return (
                    <>
                        <h1 className="title">Check-in por Identificación</h1>

                        <button 
                            style={{width:'100px'}} 
                            className="roboto-bold button-submit" 
                            onClick={() => setCheckIn("")}
                        >
                            Volver
                        </button>
                    </>
                );
            default:
                return null;
        }
    };

    return (
        <section className="section-check-in">
            {renderTipoCheckIn()}
            
            {alerta && <Alertas mensaje={alerta} onClick={() => setAlerta("")} />}
            {alertaCambioSilla && (
                <Alertas 
                    mensaje={alertaCambioSilla} 
                    onConfirm={onConfirmCambioSilla} 
                    onCancel={onCancelCambioSilla} 
                />
            )}
        </section>
    );
};

export default CheckIn;