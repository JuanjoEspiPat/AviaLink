import { useState } from "react";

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
    const [mensajeError, setMensajeError] = useState("");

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
            <div className="container">
                <div className="container">
                    <img src="" alt="Avion" />
                    <div className="note">
                        <p>AviaLink: Tu aerolinea confiable, conectando destinos con confort, seguridad y estilo.</p>
                    </div>
                </div>
                <div className="container">
                    <form className="register" onSubmit={handleSubmit}>
                        <h1 className="title">Registro</h1>
                        <div className="field">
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
                        <div className="field">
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
                        <div className="field">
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
                        <div className="field">
                            <label className="label">Nombre de Usuario</label>
                            <div className="control">
                                <input 
                                    type="text"
                                    placeholder="Nombre de Usuario"
                                    value={nombreUsuario}
                                    onChange={(e) => setNombreUsuario(e.target.value)}
                                    className="input"
                                    required
                                />
                            </div>
                        </div>
                        <div className="field">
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
                        <div className="field">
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
                        <div className="field">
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
                        <div className="field">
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
                        <div className="field">
                            <label className="label">Genero</label>
                            <div className="control">
                                <input 
                                    type="text"
                                    placeholder="Genero"
                                    value={genero}
                                    onChange={(e) => setGenero(e.target.value)}
                                    className="input"
                                    required
                                />
                            </div>
                        </div>
                        <div className="field">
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
                        <div className="field">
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
                        <div className="field">
                            <label className="label">Imagen de Perfil</label>
                            <div className="control">
                                <input 
                                    type="file"
                                    value={imagenPerfil}
                                    placeholder="Subir foto de Perfil"
                                    onChange={(e) => setImagenPerfil(e.target.files[0])}
                                    className="input"
                                />
                            </div>
                        </div>
                        <p>{mensajeError}</p>
                        <button className="button-submit" type="submit">
                            Registrarse
                        </button>
                    </form>
                </div>
            </div>
        )
    }

export default Registro;