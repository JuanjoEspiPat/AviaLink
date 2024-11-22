import React, { useState, useContext, useEffect, useMemo } from 'react';
import { useLocation, Navigate, useNavigate } from 'react-router-dom';
import { putDataWithToken } from '../services/Api';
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
    const { id_reserva, clase, id_vuelo, cant_pasajeros } = location.state || {};
    console.log(id_reserva, clase, id_vuelo, cant_pasajeros);
    const navigate = useNavigate();
    const { token } = useContext(UserContext);
    
    // Simulación de datos de reserva
    const ejemploDatos = {
        idReserva: 1,
        cantidadPasajeros: 3,
        pasajerosData: [
            {
                tipoDocumento: "DNI",
                numeroDocumento: "12345678",
                nombre: "Juan",
                apellido: "Pérez",
                fechaNacimiento: "1990-01-01",
                telefono: "987654321",
                correoElectronico: "juan.perez@example.com",
                genero: "Masculino",
                nombreContacto: "Maria Pérez",
                correoContacto: "maria.perez@example.com"
            },
            {
                tipoDocumento: "Pasaporte",
                numeroDocumento: "A1234567",
                nombre: "Ana",
                apellido: "García",
                fechaNacimiento: "1985-05-15",
                telefono: "912345678",
                correoElectronico: "ana.garcia@example.com",
                genero: "Femenino",
                nombreContacto: "Carlos García",
                correoContacto: "carlos.garcia@example.com"
            },
            {
                tipoDocumento: "Cédula",
                numeroDocumento: "87654321",
                nombre: "Luis",
                apellido: "Martínez",
                fechaNacimiento: "1992-12-12",
                telefono: "987123456",
                correoElectronico: "luis.martinez@example.com",
                genero: "Masculino",
                nombreContacto: "Laura Martínez",
                correoContacto: "laura.martinez@example.com"
            }
        ]
    };

    // Usar useMemo para evitar recálculos innecesarios
    const pasajerosData = useMemo(() => ejemploDatos.pasajerosData, []);

    // Usar el estado inicial directamente con el valor de pasajerosData
    const [formData, setFormData] = useState(pasajerosData);
    const [errors, setErrors] = useState({});
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validateField = (name, value) => {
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
                if (edad > 120) {
                    error = "La fecha de nacimiento no es válida.";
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
            newState[index] = { ...newState[index], [fieldName]: value };
            return newState;
        });

        const error = validateField(name, value);
        if (error) {
            setErrors(prev => ({ ...prev, [name]: error }));
        } else {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const validatePassengers = () => {
        let allFieldsValid = true;
        let validationErrors = {};

        formData.forEach((pasajero, index) => {
            Object.entries(pasajero).forEach(([key, value]) => {
                const fieldValue = value?.toString() || '';
                if (!fieldValue.trim()) {
                    validationErrors[`${key}-${index}`] = "Este campo es requerido";
                    allFieldsValid = false;
                } else {
                    const error = validateField(`${key}-${index}`, fieldValue);
                    if (error) {
                        validationErrors[`${key}-${index}`] = error;
                        allFieldsValid = false;
                    }
                }
            });
        });

        setErrors(validationErrors);
        return allFieldsValid && Object.keys(validationErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        try {
            const isValid = validatePassengers();
            if (isValid) {
                setSuccess('Reserva simulada actualizada con éxito');
            } else {
                const firstError = document.querySelector('.error-message');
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
                                <select id={`tipoDocumento-${index}`} name={`tipoDocumento-${index}`} value={pasajero.tipoDocumento} onChange={handleChange} required>
                                    <option value="">Seleccionar</option>
                                    <option value="DNI">DNI</option>
                                    <option value="Pasaporte">Pasaporte</option>
                                    <option value="Cédula">Cédula</option>
                                </select>
                                {errors[`tipoDocumento-${index}`] && <span className="roboto-bold error-message">{errors[`tipoDocumento-${index}`]}</span>}
                            </div>
                            <div className="field-item">
                                <label htmlFor={`numeroDocumento-${index}`}>Número de Documento:</label>
                                <input type="text" id={`numeroDocumento-${index}`} name={`numeroDocumento-${index}`} value={pasajero.numeroDocumento} onChange={handleChange} required />
                                {errors[`numeroDocumento-${index}`] && <span className="roboto-bold error-message">{errors[`numeroDocumento-${index}`]}</span>}
                            </div>
                            <div className="field-item">
                                <label htmlFor={`nombre-${index}`}>Nombres:</label>
                                <input type="text" id={`nombre-${index}`} name={`nombre-${index}`} value={pasajero.nombre} onChange={handleChange} required />
                                {errors[`nombre-${index}`] && <span className="roboto-bold error-message">{errors[`nombre-${index}`]}</span>}
                            </div>
                            <div className="field-item">
                                <label htmlFor={`apellido-${index}`}>Apellidos:</label>
                                <input type="text" id={`apellido-${index}`} name={`apellido-${index}`} value={pasajero.apellido} onChange={handleChange} required />
                                {errors[`apellido-${index}`] && <span className="roboto-bold error-message">{errors[`apellido-${index}`]}</span>}
                            </div>
                        </div>
                        <div className="field-group">
                            <div className="field-item">
                                <label htmlFor={`fechaNacimiento-${index}`}>Fecha de Nacimiento:</label>
                                <input type="date" id={`fechaNacimiento-${index}`} name={`fechaNacimiento-${index}`} value={pasajero.fechaNacimiento} onChange={handleChange} max={new Date().toISOString().split('T')[0]} required />
                                {errors[`fechaNacimiento-${index}`] && <span className="roboto-bold error-message">{errors[`fechaNacimiento-${index}`]}</span>}
                            </div>
                            <div className="field-item">
                                <label htmlFor={`telefono-${index}`}>Teléfono:</label>
                                <input type="tel" id={`telefono-${index}`} name={`telefono-${index}`} value={pasajero.telefono} onChange={handleChange} required />
                                {errors[`telefono-${index}`] && <span className="roboto-bold error-message">{errors[`telefono-${index}`]}</span>}
                            </div>
                            <div className="field-item">
                                <label htmlFor={`correoElectronico-${index}`}>Correo Electrónico:</label>
                                <input type="email" id={`correoElectronico-${index}`} name={`correoElectronico-${index}`} value={pasajero.correoElectronico} onChange={handleChange} required />
                                {errors[`correoElectronico-${index}`] && <span className="roboto-bold error-message">{errors[`correoElectronico-${index}`]}</span>}
                            </div>
                            <div className="field-item">
                                <label htmlFor={`genero-${index}`}>Género:</label>
                                <select id={`genero-${index}`} name={`genero-${index}`} value={pasajero.genero} onChange={handleChange} required>
                                    <option value="">Seleccionar</option>
                                    <option value="Masculino">Masculino</option>
                                    <option value="Femenino">Femenino</option>
                                    <option value="Otro">Otro</option>
                                </select>
                                {errors[`genero-${index}`] && <span className="roboto-bold error-message">{errors[`genero-${index}`]}</span>}
                            </div>
                        </div>

                        {/* Fila para Nombre de Contacto y Correo del Contacto */}
                        <div className="field-group">
                            <div className="field-item">
                                <label htmlFor={`nombreContacto-${index}`}>Nombre de Contacto:</label>
                                <input type="text" id={`nombreContacto-${index}`} name={`nombreContacto-${index}`} value={pasajero.nombreContacto} onChange={handleChange} required />
                                {errors[`nombreContacto-${index}`] && <span className="roboto-bold error-message">{errors[`nombreContacto-${index}`]}</span>}
                            </div>
                            <div className="field-item">
                                <label htmlFor={`correoContacto-${index}`}>Correo Electrónico del Contacto:</label>
                                <input type="email" id={`correoContacto-${index}`} name={`correoContacto-${index}`} value={pasajero.correoContacto} onChange={handleChange} required />
                                {errors[`correoContacto-${index}`] && <span className="roboto-bold error-message">{errors[`correoContacto-${index}`]}</span>}
                            </div>
                        </div>

                    </div>
                ))}
                
                {/* Mostrar errores generales */}
                {errors.general && (<span className="roboto-bold error-message">{errors.general}</span>)}
                
                {/* Botones para actualizar y volver */}
                <div className="button-container">
                    <button type="button" className="btn volver-btn" onClick={() => navigate(-1)} disabled={isSubmitting}>
                        Volver
                    </button>
                    {/* Comentar el botón si no se desea enviar datos a la API */}
                    {/* 
                    <button type="submit" className="btn reservar-btn" disabled={isSubmitting}>
                        {isSubmitting ? 'Procesando...' : 'Actualizar'}
                    </button> 
                    */}
                    {/* Mensaje simulado en lugar del botón */}
                    {!isSubmitting && (
                        <>
                            {' '}
                            Reserva simulada actualizada con éxito.
                        </>
                    )}
                </div>
            </form>

            {success && (<Alertas mensaje={success} tipo="success" redirige={true} link={'/'}/>)}
            {error && (<Alertas mensaje={error} tipo="error"/>)}
        </div>
    );
    };

export default EditarReserva;