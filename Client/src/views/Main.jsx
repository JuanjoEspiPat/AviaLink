import { useState, useEffect, useContext } from "react";
import "../styles/Vuelos.css"
import "../styles/CardNews.css";
import { Link, useNavigate } from 'react-router-dom';
import ciudadesJSON from '../lugaresVuelosNacionales.json';
import { fetchBuscarVuelos, fetchData, getDataWithToken } from "../services/Api";
import { Card } from "@mui/material";
import CardNews from "../components/CardNews.jsx";
import { UserContext } from "../context/UserContext";


const Main = () => {
    const promoImage = "/img/promo.svg";
    const logoImage = "/icons/logo.png";
    const facebookImage = "/icons/facebook.png";
    const instagramImage = "/icons/instagram.png";
    const twitterImage = "/icons/twitter.png";
    const youtubeImage = "/icons/youtube.png";

    const [isHovered, setIsHovered] = useState(false);
    const [isHoveredCorreo, setIsHoveredCorreo] = useState(false);
    const { token } = useContext(UserContext);

    const [formData, setFormData] = useState({
        ciudadOrigen: "",
        ciudadDestino: "",
        fechaIda: "",
        tipoTrayecto: "",
        tipoPrecio: "",
        fechaVuelta: "",
        numPasajeros: 0,
        precioMin: 0,
        precioMax: 0
    });

    const [errors, setErrors] = useState({
        ciudadOrigen: "",
        ciudadDestino: "",
        fechaIda: "",
        tipoTrayecto: "",
        tipoPrecio: "",
        fechaVuelta: "",
        numPasajeros: "",
        rangoPrecio: "",
        precioMin: "",
        precioMax: ""
    });

    const [ciudadesOrigen, setCiudadesOrigen] = useState([]);
    const [ciudadesDestino, setCiudadesDestino] = useState([]);
    const [error, setError] = useState(null);
    const [regex, setRegex] = useState(new RegExp("[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?"));
    const [rangoPrecio, setRangoPrecio] = useState("");
    const [vuelosProgramados, setVuelosProgramados] = useState([]);
    const [vuelosRecomendados, setVuelosRecomendados] = useState([]);

    const navigate = useNavigate();
    const handleNavigate = (result, buscado) => {
        navigate('/seleccionar_vuelo', { state: { data: result, busqueda: buscado } });
    };

    useEffect(() => {
        // Limpiar campos cuando hay un éxito
        setFormData({
            ciudadOrigen: null,
            ciudadDestino: null,
            fechaIda: null,
            tipoTrayecto: null,
            tipoPrecio: null,
            fechaVuelta: null,
            numPasajeros: null
        });

    }, []);

    useEffect(() => {
        const fetchCiudades = async () => {
            try {
                const data = ciudadesJSON.LugaresNacionales;
                const ciudadesOrigenList = data.map(departamento => departamento.capital);
                
                setCiudadesOrigen(ciudadesOrigenList);
                setCiudadesDestino(ciudadesOrigenList); 

            } catch (error) {
                console.error("Error al obtener las ciudades:", error);
            }
        };

        fetchCiudades(); 
    }, []);

    useEffect(() => {
        // Actualizar ciudades destino dependiendo de la ciudad de origen seleccionada
        if (formData.ciudadOrigen) {
            let ciudadesDestinoList = ciudadesOrigen;

            if (["Pereira", "Bogotá", "Medellín", "Cali", "Cartagena de Indias"].includes(formData.ciudadOrigen)) {
                ciudadesDestinoList = [
                    "Madrid",
                    "Londres",
                    "New York",
                    "Buenos Aires",
                    "Miami",
                    ...ciudadesOrigen
                ];
            }

            setCiudadesDestino(ciudadesDestinoList);
        }
    }, [formData.ciudadOrigen, ciudadesOrigen]);


    useEffect(() => {
        const fetchVuelos = async () => {
            try {
                const response = await fetchData(`/api/vuelos_programados`);
                // Verificar si la respuesta es un objeto y convertirla a un array
                const vuelosProgramadosArray = response && typeof response === 'object' ? Object.values(response) : [];
                setVuelosProgramados(vuelosProgramadosArray);
            } catch (error) {
                console.error("Error fetching vuelos programados:", error);
                setVuelosProgramados([]);
            }
        };
    
        fetchVuelos();
    }, []);

    useEffect(() => {
        const fetchVuelosRecomendados = async () => {
            try {
                const response = await getDataWithToken(`/api/vuelos_recomendados`, token);
                // Verificar si la respuesta es un objeto y convertirla a un array
                const vuelosProgramadosArray = response && typeof response === 'object' ? Object.values(response) : [];
                setVuelosRecomendados(vuelosProgramadosArray);
            } catch (error) {
                console.error("Error fetching vuelos programados:", error);
                setVuelosRecomendados([]);
            }
        };
    
        fetchVuelosRecomendados();
    }, [token]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (value === "") {
            setFormData((prevData) => ({
                ...prevData,
                [name]: null
            }));
        } else {
            setFormData((prevData) => ({
                ...prevData,
                [name]: value
            }));
        }
    };

    const handleChangePrecio = (e) => {
        const value = e.target.value;
        if (value === "") {
            setRangoPrecio("");
        } else {
            setRangoPrecio(value);
        }
    
        const precios = value.match(/\d+/g); 
        if (precios && precios.length === 2) {
            const precio_min = parseInt(precios[0], 10);
            const precio_max = parseInt(precios[1], 10);
            
            setFormData((prevData) => ({
                ...prevData,
                precioMin: precio_min || null,
                precioMax: precio_max || null
            }));
        }
    };

    useEffect(() => {
        if (formData.precioMax == null){
            formData.precioMax = 1000000000;
        }
    }, [formData.precioMax]);

    useEffect(() => {
        if (formData.ciudadOrigen || formData.ciudadDestino || formData.fechaIda || formData.tipoTrayecto || formData.tipoPrecio || formData.fechaVuelta || formData.numPasajeros) {
            setError("");
        }
    }, [formData]);

    const handleSearch = async () => {
        setError(null); 
        if (formData.ciudadOrigen || formData.ciudadDestino || formData.fechaIda || formData.tipoTrayecto || formData.tipoPrecio || formData.fechaVuelta || formData.numPasajeros || formData.precioMin || formData.precioMax
            || (!formData.ciudadOrigen && !formData.ciudadDestino && !formData.fechaIda && !formData.tipoTrayecto && !formData.tipoPrecio && !formData.fechaVuelta && !formData.numPasajeros && !formData.precioMin && !formData.precioMax) 
        ) {
            try {
                const result = await fetchBuscarVuelos(formData);
                console.log(result);
                handleNavigate(result, formData); 
            } catch (error) {
                const errorMessage = error.message || 'Ocurrió un error al buscar los vuelos';
                
                if (errorMessage === 'Debe especificar una ciudad de origen') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Por favor, seleccione una ciudad de origen" }));
                } else if(errorMessage === 'La ciudad de origen no puede ser igual a la de destino' && formData.ciudadOrigen !== "" && formData.ciudadDestino !== "") {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "La ciudad de origen no puede ser igual a la de destino" }));
                } else if (errorMessage === 'La fecha de ida no puede ser mayor a la de vuelta') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "No se puede seleccionar una fecha de vuelta anterior a la de ida" }));
                } else if (errorMessage === 'Debe especificar fecha de ida y fecha de vuelta para el trayecto ida y vuelta') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Por favor, seleccione una fecha de ida y una fecha de vuelta" }));
                } else if (errorMessage === 'Debe especificar una ciudad de destino para trayecto ida y vuelta') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Por favor, seleccione una ciudad de destino" }));
                } else if (errorMessage === 'El número de pasajeros debe ser al menos 1') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Debe seleccionar al menos un pasajero" }));
                } else if (errorMessage === 'El número de pasajeros debe ser un número entero') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Hubo un error con el número de pasajeros" }));
                } else if (errorMessage === 'No se encontraron vuelos') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "No se encontraron vuelos disponibles" }));
                } else if (errorMessage === 'El rango de precios debe ser mayor a 0') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Los precios deben ser mayores a 0" }));
                } else if (errorMessage === 'No se encontraron vuelos con los precios especificados') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "No hay vuelos en el rango de precios" }));
                } else {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: errorMessage }));
                }
            }
        } 
    };

    const handleNews = async () => {
        try {
            const response = await getDataWithToken(`/api/suscribirse_noticias`, token);
            setError(response.detail);
        } catch (error) {
            console.error(error);
            setError("No estás registrado para recibir noticias");
        }
    };

    return (
        <div className="section-main">
            <div className="big-container">
                <div className="big-container-container">
                    <label className="roboto" style={{padding:'2%'}}>Busca el viaje de tus sueños</label>
                    <div className="field-container-vuelo">
                        <div className="field-container-vuelo-container">
                            <label id="ciudadOrigen" className="roboto-bold">Origen</label>
                            <select
                                id="ciudadOrigen"
                                name="ciudadOrigen"
                                onChange={handleChange}
                                value={formData.ciudadOrigen}
                                className="input-password"
                                style={{width: '70%', backgroundColor: 'var(--blanco)'}}
                            >
                                <option value="">Seleccione</option>
                                {ciudadesOrigen.map((ciudad, index) => (
                                    <option key={index} value={ciudad}>
                                        {ciudad}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="field-container-vuelo-container">
                            <label id="ciudadDestino" className="roboto-bold">Destino</label>
                            <select
                                id="ciudadDestino"
                                name="ciudadDestino"
                                onChange={handleChange}
                                value={formData.ciudadDestino}
                                className="input-password"
                                style={{width: '70%', backgroundColor: 'var(--blanco)'}}
                            >
                                <option value="">Seleccione</option>
                                {ciudadesDestino.map((ciudad, index) => (
                                    <option key={index} value={ciudad}>
                                        {ciudad}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="field-container-vuelo-container">
                            <label id="fechaIda" className="roboto-bold">Fecha de ida</label>
                            <input
                                type="date"
                                id="fechaIda"
                                name="fechaIda"
                                onChange={handleChange}
                                value={formData.fechaIda}
                                className="input-password"
                                style={{width: '68%', backgroundColor: 'var(--blanco)', height: '40px'}}
                            />
                        </div>
                        <div className="field-container-vuelo-container">
                            <label id="rangoPrecios" className="roboto-bold">Personas</label>
                            <select
                                    id="numPasajeros"
                                    name="numPasajeros"
                                    onChange={handleChange}
                                    value={formData.numPasajeros}
                                    className="input-password user-black"
                                >
                                    <option value="0">+</option>
                                    <option value="1">1</option>
                                    <option value="2">2</option>
                                    <option value="3">3</option>
                                    <option value="4">4</option>
                                    <option value="5">5</option>
                            </select>
                        </div>
                    </div>
                    <div className="field-container-vuelo">
                        <div className="field-container-vuelo-container">
                            <label id="tipoTrayecto" className="roboto-bold">Tipo de trayecto</label>
                            <select
                                id="tipoTrayecto"
                                name="tipoTrayecto"
                                onChange={handleChange}
                                value={formData.tipoTrayecto}
                                className="input-password"
                                style={{width: '70%', backgroundColor: 'white'}}
                            >
                                <option value="">Seleccione</option>
                                <option value="Ida">Solo ida</option>
                                <option value="Ida y vuelta">Ida y vuelta</option>
                            </select>
                        </div>
                        <div className="field-container-vuelo-container">
                            <label id="tipoPrecio" className="roboto-bold">Tipo de precio</label>
                            <select
                                id="tipoPrecio"
                                name="tipoPrecio"
                                onChange={handleChange}
                                value={formData.tipoPrecio}
                                className="input-password"
                                style={{width: '70%', backgroundColor: 'var(--blanco)'}}
                            >
                                <option value="">Seleccione</option>
                                <option value="Clase económica">Económico</option>
                                <option value="Primera Clase">Ejecutivo</option>
                            </select>
                        </div>
                        <div className="field-container-vuelo-container">
                            <label id="fechaVuelta" className="roboto-bold">Fecha de vuelta</label>
                            <input
                                type="date"
                                id="fechaVuelta"
                                name="fechaVuelta"
                                onChange={handleChange}
                                value={formData.fechaVuelta}
                                className="input-password"
                                style={{width: '68%', backgroundColor: 'var(--blanco)', height: '40px'}}
                            />
                        </div>
                        <div className="field-container-vuelo-container">
                            <label id="rangoPrecios" className="roboto-bold">Rango de precio</label>
                            <select
                                id="rangoPrecio"
                                name="rangoPrecio"
                                onChange={handleChangePrecio}
                                className="input-password"
                                style={{width: '85%', backgroundColor: 'var(--blanco)'}}
                            >
                                <option value="" className="value-option">Seleccione</option>
                                <option value="50000-150000" className="value-option">50.000 - 150.000</option>
                                <option value="150000-300000" className="value-option">150.000 - 300.000</option>
                                <option value="300000-800000" className="value-option">300.000 - 800.000</option>
                                <option value="800000-1200000" className="value-option">800.000 - 1.200.000</option>
                                <option value="1200000-2200000" className="value-option">1.200.000 - 2.200.000</option>
                                <option value="2200000-3500000" className="value-option">2.200.000 - 3.500.000</option>
                                <option value="3500000-100000000" className="value-option">3.500.000 -</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div className="search-container">
                    
                    <button className="roboto-bold button-submit btn-edit-user" type="submit" onClick={handleSearch} style={{marginLeft:'10px'}}>
                            Buscar
                    </button>
                </div>
                <p style={{paddingLeft:'2%'}} className="roboto-bold error-message">{errors.tipoVuelo}</p>
            </div>
            
            <div className="image-container">
                <img src={promoImage} alt="Promo" className="promo-image"/>
                <Link to="/login">
                    <button className="button-promo roboto-bold "
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                    >
                        Compra ya
                    </button>
                </Link>
            </div> 
            <div className="section-news">
                <h1>Vuelos recomendados</h1>
                <div className="container-news">
                    {vuelosRecomendados && vuelosRecomendados.length > 0 ? (
                        (() => {
                            const destinosUnicos = new Set();
                            const vuelosFiltrados = [];

                            for (const vuelo of vuelosRecomendados) {
                                if (!destinosUnicos.has(vuelo.ciudadDestino)) {
                                    destinosUnicos.add(vuelo.ciudadDestino);
                                    vuelosFiltrados.push(vuelo);
                                }
                                
                                if (vuelosFiltrados.length === 3) break;
                            }

                            return vuelosFiltrados.map((vuelo, index) => (
                                <CardNews key={index} vuelo={vuelo} />
                            ));
                        })()
                    ) : vuelosProgramados && vuelosProgramados.length > 0 ? (
                        (() => {
                            const destinosUnicos = new Set();
                            const vuelosFiltrados = [];

                            for (const vuelo of vuelosProgramados) {
                                if (!destinosUnicos.has(vuelo.ciudadDestino)) {
                                    destinosUnicos.add(vuelo.ciudadDestino);
                                    vuelosFiltrados.push(vuelo);
                                }
                                
                                if (vuelosFiltrados.length === 3) break;
                            }

                            return vuelosFiltrados.map((vuelo, index) => (
                                <CardNews key={index} vuelo={vuelo} />
                            ));
                        })()
                    ) : (
                        <p className="roboto-bold">No hay vuelos recomendados</p>
                    )}
                </div>
                <button className="button-news roboto-bold" onClick={() => navigate('/noticias')}>Ver más</button>
            </div>
            <div className="section-tips">
                <p className="roboto-bold tittle-tips">Tips para viajar</p>
                <div class="tips-container">
                    <section class="tip">
                        <h2>1. Planifica con Anticipación</h2>
                        <p>Investiga sobre tu destino, crea un itinerario y haz reservas con anticipación para evitar sorpresas.</p>
                    </section>

                    <section class="tip">
                        <h2>2. Empaca Inteligentemente</h2>
                        <p>Haz una lista de lo que necesitas llevar y empaca solo lo esencial. Recuerda que puedes lavar ropa en el destino.</p>
                    </section>

                    <section class="tip">
                        <h2>3. Mantente Seguro</h2>
                        <p>Investiga las costumbres locales y mantén tus pertenencias seguras. Considera contratar un seguro de viaje.</p>
                    </section>

                    <section class="tip">
                        <h2>4. Prueba la Comida Local</h2>
                        <p>No te limites a los restaurantes turísticos; busca lugares donde coman los locales para disfrutar de la auténtica gastronomía.</p>
                    </section>

                    <section class="tip">
                        <h2>5. Aprende Algunas Frases Clave</h2>
                        <p>Aprender algunas frases en el idioma local puede facilitar la comunicación y mostrar respeto hacia la cultura.</p>
                    </section>

                    <section class="tip">
                        <h2>6. Mantén una Actitud Abierta</h2>
                        <p>Viajar es una oportunidad para aprender y crecer. Mantén una mente abierta y disfruta de nuevas experiencias.</p>
                    </section>
                </div>
            </div>
            <footer className="footer">
                <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 30%', textAlign: 'center', minWidth: '250px' }}>
                        <img src={logoImage} alt="Logo" style={{ width: '80%', marginLeft: '10%', marginTop: '30px', height: 'auto' }} />
                        <p className="roboto-bold p-color">Contáctanos: 01800-123-4567</p>
                        <p className="roboto-bold p-color">Correo: soporte.avialink@gmail.com</p>
                    </div>
                    <div className='image-susc-footer' style={{ flex: '1 1 40%', textAlign: 'center', minWidth: '300px' }}>
                        <label className="roboto-bold p-color">Suscribete a nuestro canal de noticias</label>
                        <div style={{ display: 'flex', flexDirection:'column', alignItems: 'center', flexWrap: 'wrap' }}>
                            <button
                                className="button-submit roboto-bold"
                                style={{
                                    width: '20%',
                                    height: '40px',
                                    marginTop: '10px',
                                    marginLeft: '10px',
                                    fontSize: '20px',
                                    backgroundColor: isHoveredCorreo ? 'var(--color6)' : 'var(--color4)',
                                    cursor: 'pointer',
                                    minWidth: '80px',
                                }}
                                onMouseEnter={() => setIsHoveredCorreo(true)}
                                onMouseLeave={() => setIsHoveredCorreo(false)}
                                onClick={handleNews}
                            >
                                Enviar
                            </button>
                            <p className="roboto-bold" style={{color:'var(--blanco)', marginTop:'5px'}}>{error}</p>
                        </div>
                        <p className="roboto p-color" style={{ fontSize: '12px' }}>Al suscribirse acepta las políticas de privacidad para el manejo de sus datos personales</p>
                    </div>
                    <div className="responsive-margin" style={{ flex: '1 1 30%', textAlign: 'center', minWidth: '250px' }}>
                        <p className="roboto-bold p-color">Siguenos en:</p>
                        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <img src={facebookImage} alt="Facebook" style={{ width: '30px', height: '30px', marginRight: '10px' }} />
                            <img src={instagramImage} alt="Instagram" style={{ width: '30px', height: '30px', marginRight: '10px' }} />
                            <img src={twitterImage} alt="Twitter" style={{ width: '30px', height: '30px', marginRight: '10px' }} />
                            <img src={youtubeImage} alt="Youtube" style={{ width: '30px', height: '30px', marginRight: '10px' }} />
                        </div>
                    </div>
                </div>
                <p className="roboto-bold p-color" style={{justifySelf:'center'}}>© 2024 Avialink. Todos los derechos reservados.</p>
            </footer>
        </div>                    
    );
};

export default Main;