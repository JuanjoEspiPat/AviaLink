import { useEffect, useState } from "react";
import { deleteImage, postData, uploadImage } from "../services/Api";
import Alertas from "../components/Alertas";

import '../styles/Registro.css';
import { InputsSelectsStyles } from '../styles/inputsSelects';

import SelectorCiudades from "../components/SelectorCiudades";

import { colors, FormControl, MenuItem, Select } from '@mui/material';
import GoogleMaps from "../components/SelectorGoogleMaps";

const Registro = () => {
    const [formData, setFormData] = useState({
        nombreUsuario: "",
        nombre: "",
        apellido: "",
        email: "",
        contraseña: "",
        confirmarContraseña: "",
        fechaNacimiento: "",
        direccion: "",
        genero: "",
        lugarNacimiento: "",
        documentoIdentidad: "",
        imagenPerfil: null,
    });

    const [errors, setErrors] = useState({
        nombreUsuario: "",
        nombre: "",
        apellido: "",
        email: "",
        contraseña: "",
        confirmarContraseña: "",
        direccion: "",
        documentoIdentidad: "",
        imagen: "",
    });

    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
    const [minDate, setMinDate] = useState("");
    const [maxDate, setMaxDate] = useState("");

    const regex = {
        nombres: /^[A-Za-zÁÉÍÓÚáéíóúñÑ]+([ '-][A-Za-zÁÉÍÓÚáéíóúñÑ]+)*$/,
        email: /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/,
        nombreUsuario: /^[A-Za-z0-9]+([A-Za-z0-9]+)*$/,
        direccion: /^[A-Za-z0-9ÁÉÍÓÚáéíóúñÑ#.,\-º][A-Za-z0-9ÁÉÍÓÚáéíóúñÑ#.,\-º\s]*$/,
        contraseña: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        documento: /^[0-9]*$/,
    };

    const validateField = (name, value) => {
        let error = "";

        switch (name) {
            case "nombre":
            case "apellido":
                if (!regex.nombres.test(value) || value.length > 30) {
                    error = `${name.charAt(0).toUpperCase() + name.slice(1)} no válido. Solo se permiten letras, espacios, y un máximo de 30 caracteres`;
                }
                break;
            case "email":
                if (!regex.email.test(value)) {
                    error = "Correo electrónico no válido";
                }
                break;
            case "nombreUsuario":
                if (value.length < 6 || value.length > 20 || !regex.nombreUsuario.test(value)) {
                    error = "Nombre de usuario inválido. Debe tener entre 6 y 20 caracteres, y solo puede contener letras y números";
                }
                break;
            case "contraseña":
                if (!regex.contraseña.test(value)) {
                    error = "La contraseña debe tener al menos 8 caracteres, una letra mayúscula, una letra minúscula, un número y un caracter especial";
                }
                break;
            case "confirmarContraseña":
                if (value !== formData.contraseña) {
                    error = "Las contraseñas no coinciden";
                }
                break;
            case "direccion":
                if (!regex.direccion.test(value) || value.length > 300) {
                    error = "Dirección inválida. Solo se permiten letras, números, espacios, y los caracteres #.,-º";
                }
                break;
            case "documentoIdentidad":
                if (value.length < 6 || value.length > 10 || !regex.documento.test(value)) {
                    error = "Documento de identidad inválido";
                }
                break;
            default:
                break;
        }

        return error;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({ ...prevState, [name]: value }));
        setErrors(prevErrors => ({ ...prevErrors, [name]: validateField(name, value) }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        let error = "";

        if (file) {
            const allowedExtensions = /(\.jpg|\.jpeg)$/i;
            if (!allowedExtensions.exec(file.name)) {
                error = "No se seleccionó la imagen. Solo se permiten archivos con la extensión .jpg o .jpeg.";
            } else {
                const maxSizeInMB = 10;
                const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

                if (file.size > maxSizeInBytes) {
                    error = `No se seleccionó la imagen. El archivo es demasiado grande. El tamaño máximo permitido es de ${maxSizeInMB} MB.`;
                }
            }
        }

        setFormData(prevState => ({ ...prevState, imagenPerfil: file }));
        setErrors(prevErrors => ({ ...prevErrors, imagen: error }));
    };

    const submitRegistration = async () => {
        let fotoUrl = 'default.jpg';
        let fotoId = '';

        if (formData.imagenPerfil) {
            try {
                const uploadResponse = await uploadImage(formData.imagenPerfil);
                fotoUrl = uploadResponse.data.url.url;
                fotoId = uploadResponse.data.url.public_id;
            } catch (error) {
                setError("Error al subir la imagen. Por favor, inténtelo de nuevo.");
                return;
            }
        }

        const data = {
            "idUsuario": 0,
            "nombreUsuario": formData.nombreUsuario,
            "tipoUsuario": "",
            "nombre": formData.nombre,
            "apellido": formData.apellido,
            "dni": formData.documentoIdentidad,
            "fechaNacimiento": formData.fechaNacimiento,
            "lugarNacimiento": formData.lugarNacimiento,
            "genero": formData.genero,
            "correoElectronico": formData.email,
            "direccionFacturacion": formData.direccion,
            "foto": fotoUrl,
            "contrasena": formData.contraseña
        };

        try {
            const response = await postData("/api/usuarios", data);
            setSuccess('Usuario creado con éxito');
        } catch (error) {
            if (formData.imagenPerfil) {
                await deleteImage(fotoId);
            }
            setSuccess("");
            if (error.response) {
                if (error.response.data.detail === "El correo electrónico ya está en uso") {
                    setErrors(prevErrors => ({ ...prevErrors, email: "El correo electrónico ya está en uso" }));
                } else if (error.response.data.detail === "El nombre de usuario ya está en uso") {
                    setErrors(prevErrors => ({ ...prevErrors, nombreUsuario: "El nombre de usuario ya está en uso" }));
                } else if (error.response.data.detail === "El usuario ya existe") {
                    setErrors(prevErrors => ({ ...prevErrors, documentoIdentidad: "Documento de identidad ya registrado" }));
                } else {
                    setError(error.response.data.detail || 'Error en la solicitud');
                }
            } else if (error.request) {
                setError('No se recibió respuesta del servidor');
            } else {
                setError('Ocurrió un error inesperado');
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        const newErrors = {};
        Object.keys(formData).forEach(key => {
            if (key !== "imagenPerfil" && key !== "genero" && key !== "lugarNacimiento" && key !== "fechaNacimiento") {
                const error = validateField(key, formData[key]);
                if (error) newErrors[key] = error;
            }
        });

        if (Object.keys(newErrors).length === 0) {
            submitRegistration();
        } else {
            setErrors(newErrors);
        }
    };

    useEffect(() => {
        const today = new Date();
        
        const min = new Date();
        min.setFullYear(today.getFullYear() - 8);
        setMinDate(min.toISOString().split("T")[0]);

        const max = new Date();
        max.setFullYear(today.getFullYear() - 100);
        setMaxDate(max.toISOString().split("T")[0]);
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
                                    name="nombre"
                                    placeholder="Nombres *"
                                    value={formData.nombre}
                                    onChange={handleChange}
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
                                    name="apellido"
                                    placeholder="Apellidos  *"
                                    value={formData.apellido}
                                    onChange={handleChange}
                                    className="input"
                                    required
                                />
                            </div>
                        </div>
                    </div>
                    <p className="roboto-bold error-message">{errors.nombre || errors.apellido}</p>
                    <div className="field row">
                        <label className="label">Email</label>
                        <div className="control">
                            <input 
                                type="email"
                                name="email"
                                placeholder="Email *"
                                value={formData.email}
                                onChange={handleChange}
                                className="input"
                                required
                            />
                        </div>
                    </div>
                    <p className="roboto-bold error-message">{errors.email}</p>
                    <div className="field row">
                        <label className="label">Nombre de Usuario</label>
                        <div className="control">
                            <input 
                                type="text"
                                name="nombreUsuario"
                                placeholder="Nombre de Usuario *"
                                value={formData.nombreUsuario}
                                onChange={handleChange}
                                className="input"
                                required
                            />
                        </div>
                    </div>
                    <p className="roboto-bold error-message">{errors.nombreUsuario}</p>
                    <div className="field-container">
                        <div className="field field-size">
                            <label className="label">Contraseña</label>
                            <div className="control">
                                <input 
                                    type="password"
                                    name="contraseña"
                                    placeholder="Contraseña *"
                                    value={formData.contraseña}
                                    onChange={handleChange}
                                    className="input"
                                    required
                                />
                            </div>
                        </div>
                        <div className="field field-size">
                            <label className="label">Confirmar Contraseña</label>
                            <div className="control">
                                <input 
                                    type="password"
                                    name="confirmarContraseña"
                                    placeholder="Confirmar Contraseña *"
                                    value={formData.confirmarContraseña}
                                    onChange={handleChange}
                                    className="input"
                                    required
                                />
                            </div>
                        </div>
                    </div>
                    <p className="roboto-bold error-message">{errors.contraseña || errors.confirmarContraseña}</p>
                    <div className="field row">
                        <label className="label">Direccion</label>
                        <GoogleMaps setDireccion={(value) => {
                            setFormData(prevState => ({ ...prevState, direccion: value }));
                            setErrors(prevErrors => ({ ...prevErrors, direccion: validateField("direccion", value) }));
                        }} />
                    </div>
                    <p className="roboto-bold error-message">{errors.direccion}</p>
                    <div className="field row">
                        <label className="label">Fecha de Nacimiento</label>
                        <div className="control">
                            <input 
                                type="date"
                                name="fechaNacimiento"
                                min={maxDate}
                                max={minDate}
                                value={formData.fechaNacimiento}
                                onChange={handleChange}
                                className="input"
                                required
                            />
                        </div>
                    </div>
                    <div className="field row">
                        <label className="label">Lugar de Nacimiento</label>
                        <SelectorCiudades setLugarNacimiento={(value) => setFormData(prevState => ({ ...prevState, lugarNacimiento: value }))} />
                    </div>
                    <div className="field row">
                        <label className="label">Documento de Identidad</label>
                        <div className="control">
                            <input 
                                type="text"
                                name="documentoIdentidad"
                                placeholder="Documento de Identidad *"
                                value={formData.documentoIdentidad}
                                onChange={handleChange}
                                className="input"
                                required
                            />
                        </div>
                    </div>
                    <p className="roboto-bold error-message">{errors.documentoIdentidad}</p>
                    <div className="field-container">
                        <div className="field field-size">
                            <label className="label">Género</label>
                            <FormControl fullWidth sx={InputsSelectsStyles.boxSizing}>
                                <Select
                                    sx={InputsSelectsStyles.input}
                                    required
                                    name="genero"
                                    value={formData.genero}
                                    onChange={handleChange}
                                    displayEmpty
                                    inputProps={{ 'aria-label': 'Without label' }}
                                >
                                    <MenuItem value="" sx={{color: 'text.secondary'}}>
                                        Seleccione un género *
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
                                    accept=".jpg"
                                    onChange={handleFileChange}
                                    className="upload-img"
                                />
                                <label htmlFor="imagenPerfil" className="upload-img-button">
                                    <span>Subir foto de Perfil <img src="/icons/attach_file.svg" alt="Subir foto" /></span>
                                </label>
                            </div>
                        </div>
                    </div>
                    <p className="roboto-bold error-message">{errors.imagen}</p>
                    <p className="roboto-bold error-message">{error}</p>
                    <button className="button-submit row roboto-bold" type="submit">
                        REGISTRARSE
                    </button>
                </form>
            </div>
            {success !== "" && <Alertas mensaje={success} redirige={true} link="/login" />}
        </section>
    );
};

export default Registro;