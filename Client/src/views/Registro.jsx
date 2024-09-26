import { useEffect, useState } from "react";
import { deleteImage, postData, uploadImage } from "../services/Api";
import Alertas from "../components/Alertas";

import '../styles/Registro.css';
import {InputsSelectsStyles } from '../styles/inputsSelects';

import SelectorCiudades from "../components/SelectorCiudades";

import {FormControl, MenuItem, Select} from '@mui/material';

const Registro = () => {

    const [nombreUsuario, setNombreUsuario] = useState("");
    const [nombre, setNombre] = useState("");
    const [apellido, setApellido] = useState("");
    const [email, setEmail] = useState("");
    const [contraseña, setContraseña] = useState("");
    const [confirmarContraseña, setConfirmarContraseña] = useState("");
    const [fechaNacimiento, setFechaNacimiento] = useState("");
    const [direccion, setDireccion] = useState("");
    const [genero, setGenero] = useState("");
    const [lugarNacimiento, setLugarNacimiento] = useState("");
    const [documentoIdentidad, setDocumentoIdentidad] = useState("");
    const [imagenPerfil, setImagenPerfil] = useState();
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
    const [errorContraseña, setErrorContraseña] = useState("");
    const [errorEmail, setErrorEmail] = useState("");
    const [errorNombreUsuario, setErrorNombreUsuario] = useState("");
    const [errorDocumento, setErrorDocumento] = useState("");
    const [minDate, setMinDate] = useState("");
    const [maxDate, setMaxDate] = useState("");

    const submitRegistration = async () => {

        let fotoUrl = 'default.jpg';
        let fotoId ='';

        if (imagenPerfil) {
            const uploadResponse = await uploadImage(imagenPerfil);
            fotoUrl = uploadResponse.data.url.url;
            fotoId = uploadResponse.data.url.public_id
        }

        const data = {
            "idUsuario": 0,
            "nombreUsuario": nombreUsuario,
            "tipoUsuario": "",
            "nombre": nombre,
            "apellido": apellido,
            "dni": documentoIdentidad,
            "fechaNacimiento": fechaNacimiento,
            "lugarNacimiento": lugarNacimiento,
            "genero": genero,
            "correoElectronico": email,
            "direccionFacturacion": direccion,
            "foto": fotoUrl,
            "contrasena": contraseña
        };
        try {
            const response = await postData("/api/usuarios", data);
            setSuccess('Usuario creado con exito');
        } catch (error) {
            if (imagenPerfil) {
                const response = await deleteImage(fotoId)
            }
            setSuccess(false);
            if (error.response) {
                // Si la respuesta del servidor tiene un error
                if (error.response.data.detail === "El correo electrónico ya está en uso") {
                    setErrorEmail("El correo electrónico ya está en uso");
                } else if (error.response.data.detail === "El nombre de usuario ya está en uso") {
                    setErrorNombreUsuario("El nombre de usuario ya está en uso");
                } else if (error.response.data.detail === "El usuario ya existe") {
                    setErrorDocumento("Documento de identidad ya registrado");
                } else {
                    setError(error.response.data.detail || 'Error en la solicitud');
                }
            } else if (error.request) {
                // Si no hubo respuesta del servidor
                setError('No se recibió respuesta del servidor');
            } else {
                // Si ocurrió otro tipo de error
                setError('Ocurrió un error inesperado');
            }
        }
    };

    const handleSubmit = (e) => {
        const regex = /^[0-9]*$/;
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
        setError("");
        setSuccess("");
        setErrorContraseña("");
        setErrorEmail("");
        setErrorNombreUsuario("");
        setErrorDocumento("");
        e.preventDefault();
        if (contraseña !== confirmarContraseña) {
            setErrorContraseña("Las contraseñas no coinciden");
        } else if (contraseña.length < 8) {
            setErrorContraseña("La contraseña debe tener al menos 8 caracteres");
        } else if (documentoIdentidad.length < 6 || documentoIdentidad.length > 10  || !regex.test(documentoIdentidad)) {
            setErrorDocumento("Documento de identidad inválido");
        } else if (!emailRegex.test(email)) {
            setErrorEmail("Correo electrónico inválido");
        } else {
            submitRegistration();
        }
    }

    useEffect(() => {
        const today = new Date();
        
        // Fecha mínima: 8 años
        const min = new Date();
        min.setFullYear(today.getFullYear() - 8);
        setMinDate(min.toISOString().split("T")[0]); // Fecha mínima

        // Fecha máxima: 150 años
        const max = new Date();
        max.setFullYear(today.getFullYear() - 150);
        setMaxDate(max.toISOString().split("T")[0]); // Fecha máxima
    }, []);

    return (
        <section className="main-container">
            <div className="container-1">
                <img className="avionRegistro" src="/img/avionRegistro.png" alt="Avion" />
                <p className="note roboto-bold">AviaLink: Tu aerolinea confiable, conectando <br/> destinos con confort, seguridad y estilo.</p>
            </div>
            <div className="container-2">
                <form className="register" onSubmit={handleSubmit}>
                    <h1 className="title roboto-bold row">REGISTRO</h1>
                    <div className="field-container">
                        <div className="field field-size">
                            <label className="label">Nombres</label>
                            <div className="control">
                                <input 
                                    type="text"
                                    placeholder="Nombres"
                                    value={nombre}
                                    onChange={(e) => setNombre(e.target.value)}
                                    className="input"
                                    required
                                />
                            </div>
                        </div>
                        <div className="field field-size">
                            <label className="label">Apellidos</label>
                            <div className="control">
                                <input 
                                    type="text"
                                    placeholder="Apellidos"
                                    value={apellido}
                                    onChange={(e) => setApellido(e.target.value)}
                                    className="input"
                                    required
                                />
                            </div>
                        </div>
                    </div>
                    <div className="field row">
                        <label className="label">Email</label>
                        <div className="control">
                            <input 
                                type="email"
                                placeholder="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input"
                                required
                            />
                        </div>
                    </div>
                    <p className="roboto-bold error-message">{errorEmail}</p>
                    <div className="field row">
                        <label className="label">Nombre de Usuario</label>
                        <div className="control">
                            <input 
                                type="text "
                                placeholder="Nombre de Usuario"
                                value={nombreUsuario}
                                onChange={(e) => setNombreUsuario(e.target.value)}
                                className="input"
                                required
                            />
                        </div>
                    </div>
                    <p className="roboto-bold error-message">{errorNombreUsuario}</p>
                    <div className="field row">
                        <label className="label">Contraseña</label>
                        <div className="control">
                            <input 
                                type="password"
                                placeholder="Contraseña"
                                value={contraseña}
                                onChange={(e) => setContraseña(e.target.value)}
                                className="input"
                                required
                            />
                        </div>
                    </div>
                    <div className="field row">
                        <label className="label">Confirmar Contraseña</label>
                        <div className="control">
                            <input 
                                type="password"
                                placeholder="Confirmar Contraseña"
                                value={confirmarContraseña}
                                onChange={(e) => setConfirmarContraseña(e.target.value)}
                                className="input"
                                required
                            />
                        </div>
                    </div>
                    <p className="roboto-bold error-message">{errorContraseña}</p>
                    <div className="field row">
                        <label className="label">Direccion</label>
                        <div className="control">
                            <input 
                                type="text"
                                placeholder="Direccion"
                                value={direccion}
                                onChange={(e) => setDireccion(e.target.value)}
                                className="input"
                                required
                            />
                        </div>
                    </div>
                    <div className="field-container">
                        <div className="field field-size">
                            <label className="label">Fecha de Nacimiento</label>
                            <div className="control">
                                <input 
                                    type="date"
                                    min={maxDate}
                                    max={minDate}
                                    value={fechaNacimiento}
                                    onChange={(e) => setFechaNacimiento(e.target.value)}
                                    className="input"
                                    required
                                />
                            </div>
                        </div>
                        <div className="field field-size">
                            <label className="label">Lugar de Nacimiento</label>
                            <SelectorCiudades setLugarNacimiento={setLugarNacimiento} />
                        </div>
                    </div>
                    <div className="field row">
                        <label className="label">Documento de Identidad</label>
                        <div className="control">
                            <input 
                                type="text"
                                placeholder="Documento de Identidad"
                                value={documentoIdentidad}
                                onChange={(e) => setDocumentoIdentidad(e.target.value)}
                                className="input"
                                required
                            />
                        </div>
                    </div>
                    <p className="roboto-bold error-message">{errorDocumento}</p>
                    <div className="field-container">
                        <div className="field field-size">
                            <label className="label">Género</label>
                            <FormControl fullWidth sx={InputsSelectsStyles.boxSizing}>
                                <Select
                                    sx={InputsSelectsStyles.input}
                                    required
                                    value={genero}
                                    onChange={(e) => setGenero(e.target.value)}
                                    displayEmpty
                                    inputProps={{ 'aria-label': 'Without label' }}
                                >
                                <MenuItem value="">
                                    <em>Seleccione un género</em>
                                </MenuItem>
                                    <MenuItem value={"Masculino"}>Masculino</MenuItem>
                                    <MenuItem value={"Femenino"}>Femenino</MenuItem>
                                    <MenuItem value={"Otro"}>Otro</MenuItem>
                                </Select>
                            </FormControl>
                        </div>
                        <div className="field field-size">
                            <div className="control">
                                <label className="label">Foto de perfil (opcional)</label>
                                <input 
                                    id="imagenPerfil"
                                    type="file"
                                    onChange={(e) => setImagenPerfil(e.target.files[0])}
                                    className="upload-img"
                                />
                                <label htmlFor="imagenPerfil" className="upload-img-button">
                                    <span>Subir foto de Perfil <img src="/icons/attach_file.svg" alt="Subir foto" /></span>
                                </label>
                            </div>
                        </div>
                    </div>
                    <p className="roboto-bold error-message">{error}</p>
                    <button className="button-submit row roboto-bold" type="submit">
                        REGISTRARSE
                    </button>
                </form>
                
            </div>
            {success != ""  &&<Alertas mensaje={success} redirige={true} link="/login" />}
        </section>
        )
    }

export default Registro;