import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { deleteImage, fetchUser, getUser, putDataWithToken, uploadImage } from "../services/Api";
import { Avatar, FormControl, MenuItem, Select, Box} from "@mui/material";
import Grid from '@mui/material/Grid2';

import '../styles/EditarPerfil.css';
import GoogleMaps from "../components/SelectorGoogleMaps";
import { InputsSelectsStyles } from "../styles/inputsSelects";
import SelectorCiudades from "../components/SelectorCiudades";
import Alertas from "../components/Alertas";

const Perfil = () => {
    const {token, updateUserData} = useContext(UserContext); 
    const [idUsuario, setIdUsuario] = useState(null);
    const [edit, setEdit] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
    const [minDate, setMinDate] = useState("");
    const [maxDate, setMaxDate] = useState("");
    const [previewSrc, setPreviewSrc] = useState("");
    const [foto, setFoto] = useState(null);
    const fileInputRef = useRef(null) 

    const [formData, setFormData] = useState({
        nombreUsuario: "",
        nombre: "",
        apellido: "",
        fechaNacimiento: "",
        lugarNacimiento: "",
        genero: "",
        direccionFacturacion: "",
        foto: "",
    });

    const [errors, setErrors] = useState({
        nombreUsuario: "",
        nombre: "",
        apellido: "",
        direccion: "",
        foto: "",
    });

    useEffect(() => {
        const fetchData = async () => {
            if (token) {
                const userResponse = await fetchUser(token);
                if (!userResponse) {
                    setIdUsuario(null);
                } else {
                setIdUsuario(userResponse.idUsuario);
                }
            } else {
                setIdUsuario(null);
            }
        };
    
        fetchData();
    }, [token]);
    
    useEffect(() => {
        const fetchUserType = async () => {
            if (idUsuario) {
                const userData = await getUser(idUsuario);
                setFormData((prevFormData) => ({
                    ...prevFormData, // Copia los valores anteriores
                    nombreUsuario: userData.nombreUsuario,
                    nombre: userData.nombre,
                    apellido: userData.apellido,
                    email: userData.correoElectronico,
                    fechaNacimiento: userData.fechaNacimiento,
                    lugarNacimiento: userData.lugarNacimiento,
                    documentoIdentidad: userData.dni,
                    genero: userData.genero,
                    direccionFacturacion: userData.direccionFacturacion,
                    foto: userData.foto,
                }));
                setPreviewSrc(userData.foto);
            } else {
                setFormData((prevFormData) => ({
                    ...prevFormData, // Copia los valores anteriores
                    nombreUsuario: "",
                    nombre: "",
                    apellido: "",
                    fechaNacimiento: "",
                    lugarNacimiento: "",
                    genero: "",
                    direccionFacturacion: "",
                    foto: "",
                }));
            }
        };
        fetchUserType();
    }, [idUsuario]);

    useEffect(() => {
        const today = new Date();
        
        const min = new Date();
        min.setFullYear(today.getFullYear() - 8);
        setMinDate(min.toISOString().split("T")[0]);

        const max = new Date();
        max.setFullYear(today.getFullYear() - 100);
        setMaxDate(max.toISOString().split("T")[0]);
    }, []);


    const regex = {
        nombres: /^[A-Za-zÁÉÍÓÚáéíóúñÑ]+([ '-][A-Za-zÁÉÍÓÚáéíóúñÑ]+)*$/,
        email: /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/,
        nombreUsuario: /^[A-Za-z0-9]+([A-Za-z0-9]+)*$/,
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
            default:
                break;
        }

        return error;
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        let error = "";
    
        if (file) {
          const allowedExtensions = /(\.jpg|\.jpeg)$/i;
          if (!allowedExtensions.exec(file.name)) {
            error = "Solo se permiten archivos con la extensión .jpg o .jpeg.";
          } else {
            const maxSizeInMB = 10;
            const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    
            if (file.size > maxSizeInBytes) {
              error = `El archivo es demasiado grande. El tamaño máximo permitido es de ${maxSizeInMB} MB.`;
            } else {
              // Crear URL para previsualización
              const reader = new FileReader();
              reader.onloadend = () => {
                setPreviewSrc(reader.result);
              };
              reader.readAsDataURL(file);
            }
          }
        }
    
        if (error) {
            alert(error);
        } else {
            setFoto(file);
        }
      };
    
      const handleAvatarClick = () => {
        if (edit) {
          fileInputRef.current.click();
        }
      };

    const submitEditProfile = async () => {
        let fotoUrl = '';
        let fotoId = '';

        if (foto) {
            try {
                console.log(foto);
                console.log("Subiendo imagen...");
                const uploadResponse = await uploadImage(foto);
                fotoUrl = uploadResponse.data.url.url;
                fotoId = uploadResponse.data.url.public_id;
            } catch (error) {
                console.error("Error subiendo imagen:", error);
                setError("Error al subir la imagen. Por favor, inténtelo de nuevo.");
                return;
            }
        } else {
            fotoUrl = formData.foto;
        }

        const data = {
            "nombreUsuario": formData.nombreUsuario,
            "nombre": formData.nombre,
            "apellido": formData.apellido,
            "fechaNacimiento": formData.fechaNacimiento,
            "lugarNacimiento": formData.lugarNacimiento,
            "genero": formData.genero,
            "direccionFacturacion": formData.direccionFacturacion,
            "foto": fotoUrl,
        };

        try {
            const response = await putDataWithToken(`/api/usuario/editar`, data, token);
            setSuccess("¡Cambios guardados con éxito!");
            updateUserData();
        } catch (error) {
            setEdit(true);
            if (foto) {
                await deleteImage(fotoId);
            }
            if (error.response) {
                const status = error.response.status;
                if (error.response.data.detail === "El nombre de usuario ya está en uso") {
                    setErrors(prevErrors => ({ ...prevErrors, nombreUsuario: "El nombre de usuario ya está en uso" }));
                } else if (error.response.data.detail === "No se ha realizado ningún cambio"){
                    setSuccess("No se realizó ningún cambio");
                    setEdit(false);
                } else if (status === 400) {
                    setError("Error al editar el perfil. Por favor, inténtelo de nuevo.");
                } else {
                    setError("Ocurrió un error inesperado. Por favor, intenta de nuevo.");
                }
            } else if (error.request) {
                setError("No se recibió respuesta del servidor. Verifica tu conexión.");
            } else {
                setError("Ocurrió un error inesperado. Por favor, intenta de nuevo.");
            }
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({ ...prevState, [name]: value }));
        setErrors(prevErrors => ({ ...prevErrors, [name]: validateField(name, value) }));
    };


    const handleEdit = (e) => {
        e.preventDefault();
        if (edit) {
            setError("");
            setSuccess("");

            const newErrors = {};
            Object.keys(formData).forEach(key => {
                if (key !== "foto" && key !== "genero" && key !== "lugarNacimiento" && key !== "fechaNacimiento") {
                    const error = validateField(key, formData[key]);
                    if (error) newErrors[key] = error;
                }
            });

            if (Object.keys(newErrors).length === 0) {
                submitEditProfile();
                setEdit(false);
            } else {
                setErrors(newErrors);
            }
        } else {
            setEdit(true);
        }
    };

    return (
        <section className="main-edit-user">
            <form className="edit-form" onSubmit={handleEdit}>
                <div className="field-user">
                <Box 
                    onClick={handleAvatarClick}
                    sx={{
                        position: 'relative',
                        width: 100,
                        height: 100,
                        cursor: edit ? 'pointer' : 'default'
                    }}
                    >
                    <Avatar
                        alt={formData.nombreUsuario}
                        src={previewSrc}
                        sx={{ 
                        width: '100%', 
                        height: '100%'
                        }}
                    />
                    
                    {edit && (
                    <>
                        <Box
                            sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            backgroundColor: 'rgba(0, 0, 0, 0.3)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '50%'
                            }}
                        >
                            <img src="/icons/add_a_photo.svg" alt="editar" style={{width:'50px', height:'50px'}} />
                        </Box>       
                        <input 
                            ref={fileInputRef}
                            type="file"
                            accept=".jpg,.jpeg"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                    </>
                    )}
                    </Box>
                    <label className="roboto-bold label-user">Usuario {edit && <img src="/icons/edit_black.svg" alt="editar" />}</label>
                    <input
                        type="text"
                        name="nombreUsuario"
                        className={`input-user ${edit ? "edit-input" : ""}`}
                        value={formData.nombreUsuario}
                        disabled={!edit}
                        onChange={handleChange}
                        required
                    />
                    <p className="roboto-bold error-message">{errors.nombreUsuario}</p>
                    <p className="roboto-bold error-message">{errors.foto}</p>
                </div>
                <Grid container rowSpacing={1} columnSpacing={1}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label className="roboto-bold label-user">Nombre {edit && <img src="/icons/edit_black.svg" alt="editar" />}</label>
                        <input 
                            type="text"
                            name="nombre"
                            placeholder="Nombres *"
                            value={formData.nombre}
                            onChange={handleChange}
                            className={`input ${edit ? "edit-input" : ""}`}
                            disabled={!edit}
                            required
                        />
                        {errors.nombre && <p className="roboto-bold error-message">{errors.nombre}</p>}
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label className="roboto-bold label-user">Apellido {edit && <img src="/icons/edit_black.svg" alt="editar" />}</label>
                        <div className={`control-user ${edit ? "edit" : ""}`}>
                            <input 
                                type="text"
                                name="apellido"
                                placeholder="Apellidos *"
                                value={formData.apellido}
                                onChange={handleChange}
                                className={`input ${edit ? "edit-input" : ""}`}
                                disabled={!edit}
                                required
                            />                           
                        </div>
                        {errors.apellido && <p className="roboto-bold error-message">{errors.apellido}</p>}
                    </Grid>
                    <Grid size={12}>
                        <label className="roboto-bold label-user">Correo</label>
                        <input
                            disabled
                            type="email"
                            value={formData.email}
                            className={'input'}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label className="roboto-bold label-user">Fecha de nacimiento {edit && <img src="/icons/edit_black.svg" alt="editar" />}</label>
                        <input 
                            type="date"
                            name="fechaNacimiento"
                            min={maxDate}
                            max={minDate}
                            value={formData.fechaNacimiento}
                            onChange={handleChange}
                            className={`input ${edit ? "edit-input" : ""}`}
                            disabled={!edit}
                            required
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                            <label className="roboto-bold label-user">Documento</label>
                            <input 
                                disabled
                                type="text"
                                name="documentoIdentidad"
                                placeholder="Documento de Identidad *"
                                value={formData.documentoIdentidad}
                                className="input"
                            />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label className="roboto-bold label-user">Dirección {edit && <img src="/icons/edit_black.svg" alt="editar" />}</label>
                        <GoogleMaps readOnly ={!edit} direccionInicial={formData.direccionFacturacion} setDireccion={(value) => {
                            setFormData(prevState => ({ ...prevState, direccion: value }));
                            setErrors(prevErrors => ({ ...prevErrors, direccion: validateField("direccion", value) }));
                        }} />
                        {errors.direccion && <p className="roboto-bold error-message">{errors.direccion}</p>}
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label className="roboto-bold label-user">Género {edit && <img src="/icons/edit_black.svg" alt="editar" />}</label>
                        <FormControl fullWidth sx={InputsSelectsStyles.boxSizing}>
                            <Select
                                sx={InputsSelectsStyles.input}
                                required
                                name="genero"
                                value={formData.genero}
                                onChange={handleChange}
                                displayEmpty
                                inputProps={{ 'aria-label': 'Without label' }}
                                disabled={!edit}
                            >
                                <MenuItem value={formData.genero}>{formData.genero}</MenuItem>
                                <MenuItem value={"Masculino"}>Masculino</MenuItem>
                                <MenuItem value={"Femenino"}>Femenino</MenuItem>
                                <MenuItem value={"Otro"}>Otro</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={12}>
                        <label className="roboto-bold label-user">Lugar de nacimiento {edit && <img src="/icons/edit_black.svg" alt="editar" />}</label>
                        <SelectorCiudades lugarNacimiento={formData.lugarNacimiento} disabledSelector={!edit} setLugarNacimiento={(value) => setFormData(prevState => ({ ...prevState, lugarNacimiento: value }))} />
                    </Grid>
                    <Grid size={8}>
                        <label className="roboto-bold label-user">Contraseña</label>
                        <Link to={'/cambio_contraseña'} className='btn-edit-user roboto-bold btn-cancel button-submit '>Cambiar Contraseña</Link>
                    </Grid>
                    <Grid size={12}>
                        {error !== "" && <p className="roboto-bold error-message">{error}</p>}
                        <div className="field-container-user">
                            <button type="submit" className={`roboto-bold button-submit btn-edit-user  ${edit ? "" : "btn-cancel"}`}>{edit ?<>GUARDAR CAMBIOS <img src="icons/lock.svg" alt="Editar" /> </>  : <>EDITAR PERFIL <img src="icons/edit.svg" alt="Editar" />  </> }</button>
                        </div>
                    </Grid>
                </Grid>
            </form>
            {success !== "" && <Alertas mensaje={success} redirige={false}/>}
        </section>
    );
}

export default Perfil;