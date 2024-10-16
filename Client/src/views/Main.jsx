import { useState, useEffect } from "react";
import "../styles/Vuelos.css"
import { Link, useNavigate } from 'react-router-dom';

const Main = () => {
    const promoImage = "/img/promo.png";
    const logoImage = "/icons/logo.png";
    const facebookImage = "/icons/facebook.png";
    const instagramImage = "/icons/instagram.png";
    const twitterImage = "/icons/twitter.png";
    const youtubeImage = "/icons/youtube.png";

    const [isHovered, setIsHovered] = useState(false);
    const [isHoveredCorreo, setIsHoveredCorreo] = useState(false);

    const [formData, setFormData] = useState({
        ciudadOrigen: "",
        ciudadDestino: "",
        fechaIda: "",
        tipoTrayecto: "",
        tipoPrecio: "",
        fechaVuelta: "",
        numPasajeros: 0
    });

    const [errors, setErrors] = useState({
        ciudadOrigen: "",
        ciudadDestino: "",
        fechaIda: "",
        tipoTrayecto: "",
        tipoPrecio: "",
        fechaVuelta: "",
        numPasajeros: ""
    });

    const [ciudadesOrigen, setCiudadesOrigen] = useState([]);
    const [ciudadesDestino, setCiudadesDestino] = useState([]);
    const [error, setError] = useState(null);

    const navigate = useNavigate();
    const handleNavigate = (result, buscado) => {
        navigate('/seleccionar-vuelo', { state: { data: result, busqueda: buscado } });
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
                const ciudadesOrigenList = [
                    "Leticia",
                    "Medellín",
                    "Arauca",
                    "Barranquilla",
                    "Cartagena de Indias",
                    "Tunja",
                    "Manizales",
                    "Florencia",
                    "Yopal",
                    "Popayán",
                    "Valledupar",
                    "Quibdó",
                    "Montería",
                    "Bogotá",
                    "Puerto Inírida",
                    "San José del Guaviare",
                    "Neiva",
                    "Riohacha",
                    "Santa Marta",
                    "Villavicencio",
                    "Pasto",
                    "Cúcuta",
                    "Mocoa",
                    "Armenia",
                    "Pereira",
                    "San Andrés",
                    "Bucaramanga",
                    "Sincelejo",
                    "Ibagué",
                    "Cali",
                    "Mitú",
                    "Puerto Carreño"
                ];
                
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

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prevData) => ({
            ...prevData,
            [name]: value
        }));
    };

    useEffect(() => {
        if (formData.ciudadOrigen || formData.ciudadDestino || formData.fechaIda || formData.tipoTrayecto || formData.tipoPrecio || formData.fechaVuelta || formData.numPasajeros) {
            setError("");
        }
    }, [formData]);

    const handleSearch = async () => {
        setError(null); 
    
        if (!formData.ciudadOrigen && !formData.ciudadDestino && !formData.fechaIda && !formData.tipoTrayecto && !formData.tipoPrecio && !formData.fechaVuelta && !formData.numPasajeros) {
            setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Por favor, llene alguno de los campos" }));
        } else {
            try {
                const response = await fetch('http://localhost:8000/api/buscar_vuelos', {
                    method: 'POST', 
                    headers: {
                        'Content-Type': 'application/json', 
                    },
                    body: JSON.stringify({
                        ciudadOrigen: formData.ciudadOrigen,
                        ciudadDestino: formData.ciudadDestino,
                        fecha_ida: formData.fechaIda,
                        tipo_trayecto: formData.tipoTrayecto,
                        tipo_precio: formData.tipoPrecio,
                        fecha_vuelta: formData.fechaVuelta,
                        num_pasajeros: formData.numPasajeros
                    })
                });
    
                // Si la respuesta no es exitosa, lanza un error para que sea capturado en el catch.
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.detail || 'Error desconocido');
                }
    
                const result = await response.json();
                handleNavigate(result, formData); 
            } catch (error) {
                const errorMessage = error.message || 'Ocurrió un error al buscar los vuelos';
                
                if (errorMessage === 'Debe especificar el tipo de trayecto') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Por favor, seleccione un tipo de trayecto" }));
                } else if (errorMessage === 'La fecha de ida no puede ser mayor a la de vuelta') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "No se puede seleccionar una fecha de vuelta anterior a la de ida" }));
                } else if (errorMessage === 'El número de pasajeros debe ser al menos 1') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Debe seleccionar al menos un pasajero" }));
                } else if (errorMessage === 'El número de pasajeros debe ser un número entero') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "Hubo un error con el número de pasajeros" }));
                } else if (errorMessage === 'No se encontraron vuelos') {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: "No se encontraron vuelos disponibles" }));
                } else {
                    setErrors(prevErrors => ({ ...prevErrors, tipoVuelo: errorMessage }));
                }
            }
        } 
    };
    

    return (
        <div style={{display:'flex', flexDirection:'column'}}>
            <div className="big-container sticky-div">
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
                                style={{width: '70%', backgroundColor: 'white'}}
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
                                style={{width: '70%', backgroundColor: 'white'}}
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
                                style={{width: '68%', backgroundColor: 'white', height: '40px'}}
                            />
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
                                style={{width: '70%', backgroundColor: 'white'}}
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
                                style={{width: '68%', backgroundColor: 'white', height: '40px'}}
                            />
                        </div>
                    </div>
                </div>
                <div style={{display:'flex', width:'30%'}}>
                    <div className="field-container-vuelo" style={{width: '50%', marginLeft: '2%'}}>
                        <div className="field-container-vuelo" style={{width: '40%'}}>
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
                    <div className="field-container-vuelo" style={{width: '50%', display:'flex', flexDirection:'column'}}>
                        <button className="button-submit row roboto-bold button" type="submit" onClick={handleSearch} style={{width:'100%'}}>
                            Buscar
                        </button>
                        <p className="roboto-bold error-message">{errors.tipoVuelo}</p>
                    </div> 
                </div>
            </div>
            <div className="image-container">
                <img src={promoImage} alt="Promo" style={{width: '96%', marginLeft:'2%', marginTop: '10px'}} className="promo-image"/>
                <Link to="/login">
                    <button className="button-submit" style={{
                        backgroundColor: isHovered ? 'var(--color5)' : 'var(--blanco)',
                        cursor:'pointer', 
                        color: isHovered ? 'var(--blanco)' : 'var(--color5)', 
                        fontWeight: 'bold',
                        width: '15%',
                        position: 'absolute',
                        top: '85%',
                        left: '84%',
                        transform: 'translate(-50%, -50%)'
                        }}
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                    >
                        Compra ya
                    </button>
                </Link>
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
                        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <input
                                type="email"
                                placeholder="Correo electrónico"
                                className="input-password"
                                style={{ width: '60%', height: '40px', backgroundColor: 'white', marginTop: '10px', minWidth: '200px' }}
                            />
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
                            >
                                Enviar
                            </button>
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
            </footer>
            <footer className="footer" style={{textAlign:'center'}}>
                <p className="roboto-bold p-color">© 2024 Avialink. Todos los derechos reservados.</p>
            </footer>
        </div>                    
    );
};

export default Main;