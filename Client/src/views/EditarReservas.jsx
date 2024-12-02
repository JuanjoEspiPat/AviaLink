import React, { useState, useContext, useEffect } from 'react';
import { useLocation, Navigate, useNavigate } from 'react-router-dom';
import { putDataWithToken, getDataWithToken } from '../services/Api';
import { UserContext } from "../context/UserContext";
import '../styles/ReservarVuelo.css';
import Alertas from '../components/Alertas';

const regex = {
    nombres: /^[A-Za-zÁÉÍÓÚáéíóúñÑ]+([ '-][A-Za-zÁÉÍÓÚáéíóúñÑ]+)*$/,
    email: /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/,
    documento: /^[0-9]*$/,
    telefono: /^[0-9]+$/,
};

const EditarReserva = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { id_reserva, clase, id_vuelo, cant_pasajeros } = location.state || {};
    const { token } = useContext(UserContext);
    
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [formData, setFormData] = useState([]);
    const [errors, setErrors] = useState({});
    const [activarAlerta, setActivarAlerta] = useState(false);

    if (!id_reserva) {
        return <Navigate to="/" />;
    }

    // Cargar datos existentes de la reserva
    useEffect(() => {
        const fetchReservationData = async () => {
            try {
                // Llama a la API para obtener los detalles de las reservas del usuario
                const response = await getDataWithToken('/api/mis_reservas', token);
                
                // Encuentra la reserva específica por id_reserva
                const reserva = response.find(res => res.id_reserva === id_reserva);
                
                if (reserva) {
                    setFormData(reserva.pasajeros);
                } else {
                    setError('Reserva no encontrada.');
                }
            } catch (err) {
                console.error('Error fetching reservation data:', err);
                setError('Error al cargar los datos de la reserva.');
            }
        };

        fetchReservationData();
    }, [id_reserva, token]);

    const validateField = (name, value, currentIndex = null) => {
        let error = "";
        const [fieldName] = name.split('-');
        
        switch (fieldName) {
            case "nombre":
            case "apellido":
            case "nombreContacto":
                if (!regex.nombres.test(value) || value.length > 30) {
                    error = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} no válido. Solo se permiten letras y un máximo de 30 caracteres`;
                }
                break;
            case "correoElectronico":
            case "correoContacto":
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

        for (let i = 0; i < cant_pasajeros; i++) {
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
        console.log('formData:', formData);
        setIsSubmitting(true);
        
        try {
            // Prepara los datos para la API
            const requestData = {
                idVuelo: id_vuelo,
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
                    correoContacto: pasajero.correoContacto.trim().toLowerCase()
                }))
            };

            console.log(JSON.stringify(requestData, null, 2));
            
            const response = putDataWithToken(`/api/editar_reserva`, requestData, token);
            setSuccess('Reserva actualizada con éxito');
            setActivarAlerta(true);
        } catch (error) {
            setError(
                error.response?.data?.detail || 
                error.response?.data?.message || 
                'Ocurrió un error al procesar la reserva. Por favor, intente nuevamente.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Limpiar errores previos
        setErrors({});
        
        try {
            const isValid = validatePassengers();
            if (isValid) {
                await submitReservation();
            } else {
                // Scroll al primer error
                const firstError = document.querySelector('.error-message');
                if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } catch (err) {
            setError('Ocurrió un error al validar el formulario. Por favor, intente nuevamente.');
        }
    };

    return (
        <div className="form-container">
            <h1>Editar Información del Pasajero</h1>
            
            <form onSubmit={handleSubmit}>
                {formData.map((pasajero, index) => (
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
                                    value={pasajero.tipoDocumento}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Seleccionar</option>
                                    <option value="DNI">DNI</option>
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
                                    value={pasajero.numeroDocumento}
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
                                    value={pasajero.nombre}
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
                                    value={pasajero.apellido}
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
                                    value={pasajero.fechaNacimiento}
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
                                    value={pasajero.telefono}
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
                                    value={pasajero.correoElectronico}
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
                                value={pasajero.genero}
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

                    {/* Fila para Nombre de Contacto y Correo del Contacto */}
                    <div className="field-group">
                        <div className="field-item">
                            <label htmlFor={`nombreContacto-${index}`}>Nombre de Contacto:</label>
                            <input   
                                type="text"   
                                id={`nombreContacto-${index}`}   
                                name={`nombreContacto-${index}`}   
                                value={pasajero.nombreContacto}   
                                onChange={handleChange}   
                                required   
                            />
                            {errors[`nombreContacto-${index}`] &&  
                                <span className="roboto-bold error-message">{errors[`nombreContacto-${index}`]}</span>  
                            }
                        </div>

                        {/* Correo Electrónico del Contacto */}
                        <div className="field-item">
                            <label htmlFor={`correoContacto-${index}`}>Correo Electrónico del Contacto:</label>
                            <input   
                                type="email"   
                                id={`correoContacto-${index}`}   
                                name={`correoContacto-${index}`}   
                                value={pasajero.correoContacto}   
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
            {error && (<span className="roboto-bold error-message">{error}</span>)}

            {/* Botones para actualizar y volver */}
            <div className="button-container">
                {/* Botón Volver */}
                <button   
                    type="button"   
                    className="btn volver-btn roboto-bold"   
                    onClick={() => navigate(-1)}   
                    disabled={isSubmitting}  
                >
                    Volver  
                </button>

                {/* Botón para enviar datos a la API */}
                <button   
                    type="submit"   
                    className="btn reservar-btn roboto-bold"   
                    disabled={isSubmitting}  
                >
                    {isSubmitting ? 'Procesando...' : 'Actualizar'}  
                </button>                
            </div>               
        </form>

        {/* Mensajes de éxito o error */}
        {activarAlerta && (<Alertas mensaje={success} tipo="success" redirige={true} link={'/reservas'}/>)}
        {error && (<Alertas mensaje={error} tipo="error"/>)}
    </div>  
);  
};  

export default EditarReserva;  