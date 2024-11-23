import React, { useState, useContext } from 'react';
import { useLocation, Navigate, useNavigate } from 'react-router-dom';
import { postDataWithToken } from '../services/Api';
import { UserContext } from "../context/UserContext";
import '../styles/ReservarVuelo.css';
import Alertas from '../components/Alertas';

const regex = {
    nombres: /^[A-Za-zÁÉÍÓÚáéíóúñÑ]+([ '-][A-Za-zÁÉÍÓÚáéíóúñÑ]+)*$/,
    email: /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/,
    documento: /^[0-9]*$/,
    telefono: /^[0-9]+$/,
};

const ReservarVuelo = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { id, clase, cantidad,tipo} = location.state || {};
    const { token } = useContext(UserContext);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [formData, setFormData] = useState(
        Array.from({ length: cantidad }, () => ({
            tipoDocumento: "",
            numeroDocumento: "",
            nombre: "",
            apellido: "",
            fechaNacimiento: "",
            telefono: "",
            correoElectronico: "",
            genero: "",
            nombreContacto: "",
            correoContacto: ""
        }))
    );

    const [errors, setErrors] = useState({});

    if (!id || !clase || !cantidad) {
        return <Navigate to="/" />;
    }

    const cantidadPasajeros = Math.min(cantidad, 5);

    const validateField = (name, value, currentIndex = null) => {
        let error = "";
        const [fieldName] = name.split('-');
        
        switch (fieldName) {
            case "nombre":
            case "apellido":
            case "nombreContacto":
                if (!regex.nombres.test(value) || value.length > 30) {
                    error = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} no válido. Solo se permiten letras, espacios, y un máximo de 30 caracteres`;
                }
                break;
            case "correoElectronico":
            case "correoContacto":  // Agregada validación para correoContacto
                if (!regex.email.test(value)) {
                    error = "Correo electrónico no válido";
                }
                break;
            case "numeroDocumento":
                if (!regex.documento.test(value) || value.length < 6 || value.length > 10) {
                    error = "Número de documento no válido. Debe tener entre 6 y 10 dígitos.";
                }
                break;
            case "telefono":
                if (!regex.telefono.test(value) || value.length < 7 || value.length > 10) {
                    error = "Número de teléfono no válido. Debe tener entre 7 y 10 dígitos.";
                }
                break;
            case "fechaNacimiento":
                const fechaNacimiento = new Date(value);
                const today = new Date();
                if (fechaNacimiento > today) {
                    error = "La fecha de nacimiento no puede ser mayor a la fecha actual.";
                }
                const edad = today.getFullYear() - fechaNacimiento.getFullYear();
                if (edad > 90) {
                    error = "La fecha de nacimiento no es válida.";
                }
                if (edad < 8){
                    error = "Solo se permiten pasajeros mayores de 8 años.";
                }
                break;
            case "tipoDocumento":
                // Solo validamos el tipo de documento si tenemos el índice y la fecha de nacimiento
                if (currentIndex !== null && formData[currentIndex].fechaNacimiento) {
                    const fechaNac = new Date(formData[currentIndex].fechaNacimiento);
                    const hoy = new Date();
                    let edad = hoy.getFullYear() - fechaNac.getFullYear();
                    const m = hoy.getMonth() - fechaNac.getMonth();
                    if (m < 0 || (m === 0 && hoy.getDate() < fechaNac.getDate())) {
                        edad--;
                    }
                    
                    if (value === "Cédula" && edad < 18) {
                        error = "Los menores de 18 años no pueden viajar con cédula.";
                    } else if (value === "Tarjeta de identidad" && edad >= 18) {
                        error = "Los mayores de 18 años no pueden viajar con tarjeta de identidad.";
                    }
                }
                break;
            default:
                break;
        }
        return error;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        const [fieldName, index] = name.split('-');

        setFormData(prevState => {
            const newState = [...prevState];
            newState[index] = {
                ...newState[index],
                [fieldName]: value
            };
            return newState;
        });

        const error = validateField(name, value, parseInt(index));
        if (error) {
            setErrors(prev => ({...prev, [name]: error}));
        } else {
            setErrors(prev => {
                const newErrors = {...prev};
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const validatePassengers = () => {
        let ageCheckPassed = false;
        let duplicateCheckPassed = true;
        let allFieldsValid = true;
        const seenPassengers = new Set();
        let validationErrors = {};  // Cambiado de const a let

        for (let i = 0; i < cantidadPasajeros; i++) {
            const pasajero = formData[i];
            
            // Validar campos requeridos
            Object.entries(pasajero).forEach(([key, value]) => {
                const fieldValue = value?.toString() || '';
                if (!fieldValue.trim()) {
                    validationErrors[`${key}-${i}`] = "Este campo es requerido";
                    allFieldsValid = false;
                } else {
                    // Validar formato de cada campo
                    const error = validateField(`${key}-${i}`, fieldValue, i);
                    if (error) {
                        validationErrors[`${key}-${i}`] = error;
                        allFieldsValid = false;
                    }
                }
            });

            // Verificar duplicados de documento
            if (pasajero.tipoDocumento && pasajero.numeroDocumento) {
                const docKey = `${pasajero.tipoDocumento}-${pasajero.numeroDocumento}`;
                if (seenPassengers.has(docKey)) {
                    duplicateCheckPassed = false;
                    validationErrors[`numeroDocumento-${i}`] = "Este documento ya está registrado para otro pasajero.";
                } else {
                    seenPassengers.add(docKey);
                }
            }

            // Verificar edad
            if (pasajero.fechaNacimiento) {
                const fechaNacimiento = new Date(pasajero.fechaNacimiento);
                const today = new Date();
                let age = today.getFullYear() - fechaNacimiento.getFullYear();
                const m = today.getMonth() - fechaNacimiento.getMonth();
                if (m < 0 || (m === 0 && today.getDate() < fechaNacimiento.getDate())) {
                    age--;
                }
                if (age >= 18) {
                    ageCheckPassed = true;
                }
            }
        }

        // Verificar si hay al menos un adulto
        if (!ageCheckPassed) {
            validationErrors.general = "Debe haber al menos un pasajero mayor de edad.";
        }

        // Actualizar el estado de errores
        setErrors(validationErrors);

        // Retornar true solo si todas las validaciones pasan
        return duplicateCheckPassed && ageCheckPassed && allFieldsValid && Object.keys(validationErrors).length === 0;
    };

    const submitReservation = async () => {
        setIsSubmitting(true);
        const requestData = {
            idVuelo: id,
            clase: clase,
            cantidadPasajeros: cantidad, 
            pasajeros: formData.map(pasajero => ({
                tipoDocumento: pasajero.tipoDocumento,
                numeroDocumento: pasajero.numeroDocumento,
                nombre: pasajero.nombre.trim(),
                apellido: pasajero.apellido.trim(), 
                fechaNacimiento: pasajero.fechaNacimiento,
                telefono: pasajero.telefono.trim(),
                correoElectronico: pasajero.correoElectronico.trim().toLowerCase(),
                genero: pasajero.genero,
                nombreContacto: pasajero.nombreContacto.trim(),
                correoContacto: pasajero.correoContacto.trim().toLowerCase()  // Actualizado aquí
            }))
        };

        const requestData2 = {
            idVuelo: id,
            clase: clase,
            pasajeros: formData.map(pasajero => ({
                tipoDocumento: pasajero.tipoDocumento,
                numeroDocumento: pasajero.numeroDocumento,
                nombre: pasajero.nombre.trim(),
                apellido: pasajero.apellido.trim(), 
                fechaNacimiento: pasajero.fechaNacimiento,
                telefono: pasajero.telefono.trim(),
                correoElectronico: pasajero.correoElectronico.trim().toLowerCase(),
                genero: pasajero.genero,
                nombreContacto: pasajero.nombreContacto.trim(),
                correoContacto: pasajero.correoContacto.trim().toLowerCase()  // Actualizado aquí
            }))
        };

        try {
            if (tipo === 'carrito') {
                const response = await postDataWithToken("/api/completar_información_carrito", requestData2, token);
                setSuccess('Se ha completado la información de los pasajeros');
            } else {
                const response = await postDataWithToken("/api/completar_reserva", requestData, token);
                setSuccess('Reserva completada con éxito');
            }
        } catch (error) {
            setSuccess("");
            setError(
                error.response?.data?.detail || 
                error.response?.data?.message || 
                'Ocurrió un error al procesar la reserva. Por favor, intente nuevamente.'
            );
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        // Limpiar errores previos
        setErrors({});

        try {
            const isValid = validatePassengers();
            if (isValid) {
                await submitReservation();
            } else {
                // Scroll al primer error
                const firstError = document.querySelector('.error');
                if (firstError) {
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        } catch (err) {
            setError('Ocurrió un error al validar el formulario. Por favor, intente nuevamente.');
            console.error('Error en la validación:', err);
        }
    };
    
    return (
        <div className="form-container">
            <h1>Completar Información del Pasajero</h1>

            <form onSubmit={handleSubmit}>
                {[...Array(cantidadPasajeros)].map((_, index) => (
                    <div key={index} className="pasajero-form">
                        <div className='pasajero-tittle'>
                            <img src="/icons/user_black.svg" alt="pasajero" />
                            <h2>Pasajero {index + 1}</h2>
                        </div>

                        <div className="field-group">
                            <div className="field-item">
                                <label htmlFor={`tipoDocumento-${index}`}>Tipo de Documento:</label>
                                <select 
                                    id={`tipoDocumento-${index}`} 
                                    name={`tipoDocumento-${index}`} 
                                    value={formData[index].tipoDocumento}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Seleccionar</option>
                                    <option value="Tarjeta de identidad">Tarjeta de identidad</option>
                                    <option value="Pasaporte">Pasaporte</option>
                                    <option value="Cédula">Cédula</option>
                                </select>
                                {errors[`tipoDocumento-${index}`] && 
                                    <span className="roboto-bold error-message">{errors[`tipoDocumento-${index}`]}</span>
                                }
                            </div>

                            <div className="field-item">
                                <label htmlFor={`numeroDocumento-${index}`}>Número de Documento:</label>
                                <input 
                                    type="text" 
                                    id={`numeroDocumento-${index}`} 
                                    name={`numeroDocumento-${index}`} 
                                    value={formData[index].numeroDocumento}
                                    onChange={handleChange}
                                    required 
                                />
                                {errors[`numeroDocumento-${index}`] && 
                                    <span className="roboto-bold error-message">{errors[`numeroDocumento-${index}`]}</span>
                                }
                            </div>

                            <div className="field-item">
                                <label htmlFor={`nombre-${index}`}>Nombres:</label>
                                <input 
                                    type="text" 
                                    id={`nombre-${index}`} 
                                    name={`nombre-${index}`} 
                                    value={formData[index].nombre}
                                    onChange={handleChange}
                                    required 
                                />
                                {errors[`nombre-${index}`] && 
                                    <span className="roboto-bold error-message">{errors[`nombre-${index}`]}</span>
                                }
                            </div>

                            <div className="field-item">
                                <label htmlFor={`apellido-${index}`}>Apellidos:</label>
                                <input 
                                    type="text" 
                                    id={`apellido-${index}`} 
                                    name={`apellido-${index}`} 
                                    value={formData[index].apellido}
                                    onChange={handleChange}
                                    required 
                                />
                                {errors[`apellido-${index}`] && 
                                    <span className="roboto-bold error-message">{errors[`apellido-${index}`]}</span>
                                }
                            </div>
                        </div>

                        <div className="field-group">
                            <div className="field-item">
                                <label htmlFor={`fechaNacimiento-${index}`}>Fecha de Nacimiento:</label>
                                <input 
                                    type="date" 
                                    id={`fechaNacimiento-${index}`} 
                                    name={`fechaNacimiento-${index}`} 
                                    value={formData[index].fechaNacimiento}
                                    onChange={handleChange}
                                    max={new Date().toISOString().split('T')[0]}
                                    required 
                                />
                                {errors[`fechaNacimiento-${index}`] && 
                                    <span className="roboto-bold error-message">{errors[`fechaNacimiento-${index}`]}</span>
                                }
                            </div>

                            <div className="field-item">
                                <label htmlFor={`telefono-${index}`}>Teléfono:</label>
                                <input 
                                    type="tel" 
                                    id={`telefono-${index}`} 
                                    name={`telefono-${index}`} 
                                    value={formData[index].telefono}
                                    onChange={handleChange}
                                    required 
                                />
                                {errors[`telefono-${index}`] && 
                                    <span className="roboto-bold error-message">{errors[`telefono-${index}`]}</span>
                                }
                            </div>

                            <div className="field-item">
                                <label htmlFor={`correoElectronico-${index}`}>Correo Electrónico:</label>
                                <input 
                                    type="email" 
                                    id={`correoElectronico-${index}`} 
                                    name={`correoElectronico-${index}`} 
                                    value={formData[index].correoElectronico}
                                    onChange={handleChange}
                                    required 
                                />
                                {errors[`correoElectronico-${index}`] && 
                                    <span className="roboto-bold error-message">{errors[`correoElectronico-${index}`]}</span>
                                }
                            </div>

                            <div className="field-item">
                                <label htmlFor={`genero-${index}`}>Género:</label>
                                <select 
                                    id={`genero-${index}`} 
                                    name={`genero-${index}`}
                                    value={formData[index].genero}
                                    onChange={handleChange} 
                                    required
                                >
                                    <option value="">Seleccionar</option>
                                    <option value="Masculino">Masculino</option>
                                    <option value="Femenino">Femenino</option>
                                    <option value="Otro">Otro</option>
                                </select>
                                {errors[`genero-${index}`] && 
                                    <span className="roboto-bold error-message">{errors[`genero-${index}`]}</span>
                                }
                            </div>
                        </div>

                        {/* Fila 3: Nombre de Contacto y Correo del Contacto */}
                        <div className="field-group">
                            <div className="field-item">
                                <label htmlFor={`nombreContacto-${index}`}>Nombre de Contacto:</label>
                                <input 
                                    type="text" 
                                    id={`nombreContacto-${index}`} 
                                    name={`nombreContacto-${index}`} 
                                    value={formData[index].nombreContacto}
                                    onChange={handleChange}
                                    required 
                                />
                                {errors[`nombreContacto-${index}`] && 
                                    <span className="roboto-bold error-message">{errors[`nombreContacto-${index}`]}</span>
                                }
                            </div>

                            <div className="field-item">
                                <label htmlFor={`correoContacto-${index}`}>Correo Electrónico del Contacto:</label>
                                <input 
                                    type="email" 
                                    id={`correoContacto-${index}`} 
                                    name={`correoContacto-${index}`} 
                                    value={formData[index].correoContacto}
                                    onChange={handleChange}
                                    required 
                                />
                                {errors[`correoContacto-${index}`] && 
                                    <span className="roboto-bold error-message">{errors[`correoContacto-${index}`]}</span>
                                }
                            </div>
                        </div>
                    </div>
                ))}
                
                {/* Mostrar errores generales */}
                {errors.general && <span className="roboto-bold error-message">{errors.general}</span>}

                {/* Botones para Reservar y Volver */}
                <div className="button-container">
                    <button 
                        type="button" 
                        className="btn volver-btn roboto-bold" 
                        onClick={() => navigate(-1)}
                        disabled={isSubmitting}
                    >
                        Volver
                    </button>
                    <button 
                        type="submit" 
                        className="btn reservar-btn roboto-bold"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Procesando...' : tipo === 'carrito' ? 'Completar Información' : 'Reservar'}
                    </button>                
                </div>               
            </form>
            {success && (<Alertas mensaje={success} tipo="success" redirige={true} link={tipo === 'carrito' ? '/carrito' : '/'}/>)} 
            {error && <Alertas mensaje={error} tipo="error"/>} 
        </div>
    );
};

export default ReservarVuelo;