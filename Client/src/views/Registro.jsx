import { useState } from "react";

import '../styles/Registro.css';

const Registro = () => {

    const [nombre, setNombre] = useState("");
    const [apellido, setApellido] = useState("");
    const [email, setEmail] = useState("");
    const [nombreUsuario, setNombreUsuario] = useState("");
    const [contraseña, setContraseña] = useState("");
    const [confirmarContraseña, setConfirmarContraseña] = useState("");
    const [fechaNacimiento, setFechaNacimiento] = useState("");
    const [direccion, setDireccion] = useState("");
    const [genero, setGenero] = useState("");
    const [lugarNacimiento, setLugarNacimiento] = useState("");
    const [documentoIdentidad, setDocumentoIdentidad] = useState("");
    const [imagenPerfil, setImagenPerfil] = useState(null);
    const [mensajeError, setMensajeError] = useState("  ");

    const submitRegistration = async () => {
        const requestOptions = {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nombre: nombre,
                apellido: apellido,
                email: email,
                nombreUsuario: nombreUsuario,
                contraseña: contraseña,
                confirmarContraseña: confirmarContraseña,
                fechaNacimiento: fechaNacimiento,
                direccion: direccion,
                genero: genero,
                lugarNacimiento: lugarNacimiento,
                documentoIdentidad: documentoIdentidad,
                imagenPerfil: imagenPerfil,
            }),
        };

            const response = await fetch("http://localhost:8000/registro", requestOptions);
            const data = await response.json();

            if (!response.ok) {
                setMensajeError(data.detail);
            } else {
                // todo: setToken(data.acces_token)
                setMensajeError("Registro completo");
            }
        };

        const handleSubmit = (e) => {
            e.preventDefault();
            if (contraseña !== confirmarContraseña) {
                setMensajeError("Las contraseñas no coinciden");
            } else if (contraseña.length < 8) {
                setMensajeError("La contraseña debe tener al menos 8 caracteres");
            } else {
                setMensajeError("Registro Completo");
                // ? submitRegistration();
            }
        }
            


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
                        <p className="roboto-bold error-message">{mensajeError}</p>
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
                                        value={fechaNacimiento}
                                        onChange={(e) => setFechaNacimiento(e.target.value)}
                                        className="input"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="field field-size">
                                <label className="label">Lugar de Nacimiento</label>
                                <div className="control">
                                    <input 
                                        type="text"
                                        placeholder="Lugar de Nacimiento"
                                        value={lugarNacimiento}
                                        onChange={(e) => setLugarNacimiento(e.target.value)}
                                        className="input"
                                        required
                                    />
                                </div>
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
                        <div className="field-container">
                            <div className="field field-size">
                                <label className="label">Genero</label>
                                <div className="control">
                                    <select
                                        type="text"
                                        value={genero}
                                        onChange={(e) => setGenero(e.target.value)}
                                        className="input"
                                        required
                                    >
                                        <option value="Masculino">Masculino</option>
                                        <option value="Femenino">Femenino</option>
                                        <option value="Otro">Otro</option>
                                    </select>
                                </div>
                            </div>
                            <div className="field field-size">
                                <div className="control">
                                    <label className="label">Foto de perfil (opcional)</label>
                                    <input 
                                        id="imagenPerfil"
                                        type="file"
                                        value={imagenPerfil}
                                        placeholder="Subir foto de Perfil"
                                        onChange={(e) => setImagenPerfil(e.target.files[0])}
                                        className="upload-img"
                                    />
                                    <label htmlFor="imagenPerfil" className="upload-img-button">
                                        <span>Subir foto de Perfil <img src="/icons/attach_file.svg" alt="Subir foto" /></span>
                                    </label>
                                </div>
                            </div>
                        </div>
                        <button className="button-submit row roboto-bold" type="submit">
                            REGISTRARSE
                        </button>
                    </form>
                </div>
            </section>
        )
    }

export default Registro;