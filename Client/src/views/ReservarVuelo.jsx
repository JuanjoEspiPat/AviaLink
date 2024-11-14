import React, { useState } from 'react';
import { useLocation, Navigate, useNavigate } from 'react-router-dom';
import '../styles/ReservarVuelo.css';

const regex = {
    nombres: /^[A-Za-zÁÉÍÓÚáéíóúñÑ]+([ '-][A-Za-zÁÉÍÓÚáéíóúñÑ]+)*$/,
    email: /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/,
    documento: /^[0-9]*$/,
    telefono: /^[0-9]+$/, // Solo números para teléfono
};

const ReservarVuelo = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { id, clase, cantidad } = location.state || {};

    const [formData, setFormData] = useState({});
    const [errors, setErrors] = useState({});

    if (!id || !clase || !cantidad) {
        console.log(id, clase, cantidad)
        return <Navigate to="/" />;
    }

    const numPasajeros = cantidad;
    const cantidadPasajeros = Math.min(numPasajeros, 5);

    const validateField = (name, value) => {
        let error = "";
        const baseName = name.split('-')[0]; 
        switch (baseName) {
            case "nombre":
            case "apellido":
                if (!regex.nombres.test(value) || value.length > 30) {
                    error = `${baseName.charAt(0).toUpperCase() + baseName.slice(1)} no válido. Solo se permiten letras, espacios, y un máximo de 30 caracteres`;
                }
                break;
            case "correo":
                if (!regex.email.test(value)) {
                    error = "Correo electrónico no válido";
                }
                break;
            case "numero-documento":
                if (!regex.documento.test(value)) {
                    error = "Número de documento no válido. Debe tener entre 6 y 10 dígitos.";
                }
                break;
            case "fecha-nacimiento":
                if (new Date(value) > new Date()) {
                    error = "La fecha de nacimiento no puede ser mayor a la fecha actual.";
                }
                break;
            case "telefono":
            case "telefono-contacto":
                if (!regex.telefono.test(value) || value.length < 7 || value.length > 10) {
                    error = "Número de teléfono no válido. Debe tener entre 7 y 10 dígitos.";
                }
                break;
            case "nombre-contacto":
                if (!regex.nombres.test(value) || value.length > 30) {
                    error = "Nombre de contacto no válido. Solo se permiten letras y espacios, y un máximo de 30 caracteres.";
                }
                break;
            default:
                break;
        }

        return error;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        const index = name.split('-')[1]; // Obtener el índice del nombre del campo

        setFormData(prevState => ({
            ...prevState,
            [name]: value // Guardar el valor en formData
        }));

        setErrors(prevErrors => ({
            ...prevErrors,
            [name]: validateField(name, value) // Validar y actualizar errores
        }));
    };

    const validatePassengers = () => {
        let ageCheckPassed = false; // Para verificar si hay al menos un mayor de edad
        let duplicateCheckPassed = true; // Para verificar duplicados
        const seenPassengers = new Set(); // Para rastrear documentos únicos

        for (let i = 0; i < cantidadPasajeros; i++) {
            const documento = formData[`numero-documento-${i}`];
            const fechaNacimiento = new Date(formData[`fecha-nacimiento-${i}`]);

            // Verificar duplicados
            if (seenPassengers.has(documento)) {
                duplicateCheckPassed = false;
                errors[`numero-documento-${i}`] = "El número de documento ya está registrado.";
            } else {
                seenPassengers.add(documento);
            }

            // Verificar edad (mayor de 18)
            if (fechaNacimiento) {
                const age = new Date().getFullYear() - fechaNacimiento.getFullYear();
                if (age >= 18) {
                    ageCheckPassed = true;
                }
            }
        }

        if (!ageCheckPassed) {
            errors.general = "Debe haber al menos un pasajero mayor de edad.";
        }

        setErrors({ ...errors });
        return duplicateCheckPassed && ageCheckPassed;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (validatePassengers()) {
            // Aquí iría la lógica para enviar los datos del formulario
            console.log("Formulario enviado:", formData);
        } else {
            console.log("Errores en el formulario:", errors);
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

                        {/* Fila 1: Tipo de Documento, Número de Documento */}
                        <div className="field-group">
                            <div className="field-item">
                                <label htmlFor={`tipo-documento-${index}`}>Tipo de Documento:</label>
                                <select id={`tipo-documento-${index}`} name={`tipo-documento-${index}`} required>
                                    <option value="">Seleccionar</option>
                                    <option value="DNI">DNI</option>
                                    <option value="Pasaporte">Pasaporte</option>
                                    <option value="Cédula">Cédula</option>
                                </select>
                            </div>

                            <div className="field-item">
                                <label htmlFor={`numero-documento-${index}`}>Número de Documento:</label>
                                <input 
                                    type="text" 
                                    id={`numero-documento-${index}`} 
                                    name={`numero-documento-${index}`} 
                                    required 
                                    onChange={handleChange} 
                                />
                                {errors[`numero-documento-${index}`] && <span className="error">{errors[`numero-documento-${index}`]}</span>}
                            </div>

                            <div className="field-item">
                                <label htmlFor={`nombre-${index}`}>Nombres:</label>
                                <input 
                                    type="text" 
                                    id={`nombre-${index}`} 
                                    name={`nombre-${index}`} 
                                    required 
                                    onChange={handleChange} 
                                />
                                {errors[`nombre-${index}`] && <span className="error">{errors[`nombre-${index}`]}</span>}
                            </div>

                            <div className="field-item">
                                <label htmlFor={`apellido-${index}`}>Apellidos:</label>
                                <input 
                                    type="text" 
                                    id={`apellido-${index}`} 
                                    name={`apellido-${index}`} 
                                    required 
                                    onChange={handleChange} 
                                />
                                {errors[`apellido-${index}`] && <span className="error">{errors[`apellido-${index}`]}</span>}
                            </div>
                        </div>

                        {/* Fila 2: Fecha de Nacimiento, Teléfono, Correo Electrónico, Género */}
                        <div className="field-group">
                            <div className="field-item">
                                <label htmlFor={`fecha-nacimiento-${index}`}>Fecha de Nacimiento:</label>
                                <input type="date" id={`fecha-nacimiento-${index}`} name={`fecha-nacimiento-${index}`} required onChange={handleChange} />
                            </div>

                            <div className="field-item">
                                <label htmlFor={`telefono-${index}`}>Teléfono:</label>
                                <input 
                                    type="number" 
                                    id={`telefono-${index}`} 
                                    name={`telefono-${index}`} 
                                    required 
                                    onChange={handleChange} 
                                />
                                {errors[`telefono-${index}`] && <span className="error">{errors[`telefono-${index}`]}</span>}
                            </div>

                            <div className="field-item">
                                <label htmlFor={`correo-${index}`}>Correo Electrónico:</label>
                                <input 
                                    type="email" 
                                    id={`correo-${index}`} 
                                    name={`correo-${index}`} 
                                    required 
                                    onChange={handleChange} 
                                />
                                {errors[`correo-${index}`] && <span className="error">{errors[`correo-${index}`]}</span>}
                            </div>

                            <div className="field-item">
                                <label htmlFor={`genero-${index}`}>Género:</label>
                                <select id={`genero-${index}`} name={`genero-${index}`} required>
                                    <option value="">Seleccionar</option>
                                    <option value="Masculino">Masculino</option>
                                    <option value="Femenino">Femenino</option>
                                    <option value="Otro">Otro</option>
                                </select>
                            </div>
                        </div>

                        {/* Fila 3: Nombre de Contacto y Teléfono del Contacto */}
                        <div className="field-group">
                            <div className="field-item">
                                <label htmlFor={`nombre-contacto-${index}`}>Nombre de Contacto:</label>
                                <input 
                                    type="text" 
                                    id={`nombre-contacto-${index}`} 
                                    name={`nombre-contacto-${index}`} 
                                    required 
                                    onChange={handleChange} 
                                />
                                {errors[`nombre-contacto-${index}`] && <span className="error">{errors[`nombre-contacto-${index}`]}</span>}
                            </div>

                            <div className="field-item">
                                <label htmlFor={`telefono-contacto-${index}`}>Número de Teléfono del Contacto:</label>
                                <input 
                                    type="number" 
                                    id={`telefono-contacto-${index}`} 
                                    name={`telefono-contacto-${index}`} 
                                    required 
                                    onChange={handleChange} 
                                />
                                {errors[`telefono-contacto-${index}`] && <span className="error">{errors[`telefono-contacto-${index}`]}</span>}
                            </div>
                        </div>

                    </div>
                ))}
                
                {/* Mostrar errores generales */}
                {errors.general && <span className="error">{errors.general}</span>}

                {/* Botones para Reservar y Volver */}
                <div className="button-container">
                    <button type="button" className="btn volver-btn" onClick={() => navigate(-1)}>Volver</button>
                    <button type="submit" className="btn reservar-btn">Reservar</button>                
                </div>               
            </form>
        </div>
    );
};

export default ReservarVuelo;