import { useContext, useEffect, useState } from "react";
import { deleteImage, postDataWithToken, uploadImage } from "../services/Api";
import Alertas from "../components/Alertas";

import '../styles/Registro.css';
import { InputsSelectsStyles } from '../styles/inputsSelects';

import SelectorCiudades from "../components/SelectorCiudades";

import { colors, FormControl, MenuItem, Select } from '@mui/material';
import GoogleMaps from "../components/SelectorGoogleMaps";
import { UserContext } from "../context/UserContext";

const RegistroAdmin = () => {
    const { token} = useContext(UserContext);
    const [formData, setFormData] = useState({
        nombre: "",
        apellido: "",
        fechaNacimiento: "",
        direccion: "",
        genero: "",
        lugarNacimiento: "",
        nuevaContraseña: "",
        confirmarContraseña: "",
        imagenPerfil: null,
    });

    const [errors, setErrors] = useState({
        nombre: "",
        apellido: "",
        nuevaContraseña: "",
        confirmarContraseña: "",
        direccion: "",
        imagen: "",
    });

    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
    const [minDate, setMinDate] = useState("");
    const [maxDate, setMaxDate] = useState("");

    const regex = {
        nombres: /^[A-Za-zÁÉÍÓÚáéíóúñÑ]+([ '-][A-Za-zÁÉÍÓÚáéíóúñÑ]+)*$/,
        direccion: /^[A-Za-z0-9ÁÉÍÓÚáéíóúñÑ#.,\-º][A-Za-z0-9ÁÉÍÓÚáéíóúñÑ#.,\-º\s]*$/,
        contraseña: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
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
            case "direccion":
                if (!regex.direccion.test(value) || value.length > 300) {
                    error = "Dirección inválida. Solo se permiten letras, números, espacios, y los caracteres #.,-º";
                }
                break;
            case "nuevaContraseña":
                if (!regex.contraseña.test(value)) {
                    error = "La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un caracter especial";
                }
                break;
            case "confirmarContraseña":
                if (value !== formData.nuevaContraseña) {
                    error = "Las contraseñas no coinciden";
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
        let fotoUrl = '';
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
            "nombre": formData.nombre,
            "apellido": formData.apellido,
            "fechaNacimiento": formData.fechaNacimiento,
            "lugarNacimiento": formData.lugarNacimiento,
            "nuevaContrasena": formData.nuevaContraseña,
            "confirmarContrasena": formData.confirmarContraseña,
            "genero": formData.genero,
            "direccionFacturacion": formData.direccion,
            "foto": fotoUrl,
        };

        try {
            const response = await postDataWithToken("/api/administrador/completar_registro", data, token);
            setSuccess('Se ha completado el registro con éxito');
        } catch (error) {
            if (formData.imagenPerfil) {
                await deleteImage(fotoId);
            }
            setSuccess("");
            if (error.response) {
                setError(error.response.data.detail || 'Error en la solicitud');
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
                <p className="note roboto-bold">¡Hola Administrador! <br/> Completa el registro para poder continuar</p>
            </div>
            <div className="container-2">
                <form className="register" onSubmit={handleSubmit}>
                    <h1 className="title roboto-bold row">COMPLETAR REGISTRO</h1>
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
                        <label className="label">Nueva contraseña</label>
                        <input 
                            type="password"
                            name="nuevaContraseña"
                            placeholder="Nueva contraseña *"
                            value={formData.nuevaContraseña}
                            onChange={handleChange}
                            className="input control"
                            required
                        />
                    </div>
                    <p className="roboto-bold error-message">{errors.nuevaContraseña}</p>
                    <div className="field row">
                        <label className="label">Confirmar contraseña</label>
                        <input 
                            type="password"
                            name="confirmarContraseña"
                            placeholder="Confirmar la contraseña *"
                            value={formData.confirmarContraseña}
                            onChange={handleChange}
                            className="input control"
                            required
                        />
                    </div>
                    <p className="roboto-bold error-message">{errors.confirmarContraseña}</p>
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
            {success !== "" && <Alertas mensaje={success} redirige={true} link="/" />}
        </section>
    );
};

export default RegistroAdmin;