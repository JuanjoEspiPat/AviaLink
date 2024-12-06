from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, time

# Esquema base que puede ser heredado por otros esquemas
class UsuarioGeneralBase(BaseModel):
    idUsuario: int
    nombreUsuario: str
    tipoUsuario: str

# Esquema para representar un usuario (entrada)
class UsuarioBase(UsuarioGeneralBase):
    nombre: str
    apellido: str
    dni: str
    fechaNacimiento: date
    lugarNacimiento: str
    genero: str # Hombre, Mujer, Otro
    correoElectronico: EmailStr
    direccionFacturacion: str
    foto: Optional[str] = None

# Esquema para crear un usuario root
class RootCreate(UsuarioGeneralBase):
    contrasena: str

    class Config:
        from_attributes = True

# Esquema para crear un nuevo usuario
class UsuarioCreate(UsuarioBase):
    contrasena: str  # Necesitamos la contraseña al crear un usuario

    class Config:
        from_attributes = True

# Esquema para autenticar usuarios 
class UsuarioLogin(BaseModel):
    idUsuario: int
    nombreUsuario: str
    tipoUsuario: str  # Añadir este atributo

# Esquema para cambiar la contraseña de un usuario
class CambiarContrasena(BaseModel):
    contrasena: str
    nuevaContrasena: str
    confirmarContrasena: str

# Esquema para cambiar la contraseña de un root
class CambiarContrasenaRoot(CambiarContrasena):
    nombreUsuario: str

# Esquema para editar perfil
class EditarPerfil(BaseModel):
    nombre: str
    apellido: str
    fechaNacimiento: date
    lugarNacimiento: str
    genero: str # Hombre, Mujer, Otro
    direccionFacturacion: str
    foto: Optional[str] = None
    nombreUsuario: Optional[str] = None

# Esquema para recuperar la contraseña
class RecuperarContrasena(BaseModel):
    correoElectronico: EmailStr
    confirmarCorreoElectronico: EmailStr

# Esquema para guardar la nueva contraseña
class NuevaContrasena(BaseModel):
    nuevaContrasena: str
    confirmarContrasena: str
    token: str

#Esquema para cambiar el ID del usuario ROOT
class CambiarNombreUsuario(BaseModel):
    usuarioActual: str
    contrasenaActual: str
    nuevoUsuario: str
    confirmarUsuario: str

#Esquema para crear un administrador
class CrearAdministrador(BaseModel):
    dni: str
    nombreUsuario: str
    correoElectronico: EmailStr

#Esquema para completar el registro un administrador
class CompletarRegistroAdministrador(BaseModel):
    nombre: str
    apellido: str
    fechaNacimiento: date
    lugarNacimiento: str
    nuevaContrasena: str
    confirmarContrasena: str 
    genero: str # Hombre, Mujer, Otro
    direccionFacturacion: str
    foto: Optional[str] = None

# Esquema para crear un vuelo
class CrearVuelo(BaseModel):
    fecha : date
    hora : time
    ciudadOrigen : str
    ciudadDestino : str
    tipoVuelo : str
    costoClaseEconomica : float
    costoPrimeraClase : float
    tiempoVuelo : str

# Esquema para editar un vuelo
class EditarVuelo(BaseModel):
    id: str
    fecha : date
    hora : time
    ciudadOrigen : str
    ciudadDestino : str
    costoClaseEconomica : float
    costoPrimeraClase : float
    tiempoVuelo: str

# Esquema para buscar vuelos
class BuscarVuelo(BaseModel):
    ciudadOrigen : Optional[str] = None 
    ciudadDestino : Optional[str] = None 
    fecha_ida : Optional[date] = None
    tipo_trayecto: Optional[str] = None 
    tipo_precio: Optional[str] = None 
    fecha_vuelta : Optional[date] = None
    num_pasajeros: Optional[str] = None
    precio_min: Optional[float] = None
    precio_max: Optional[float] = None

# Esquema para que un cliente pueda agregar tarjetas de credito o debito
class AgregarTarjeta(BaseModel):
    nombreTitular: str
    numeroTarjeta: str
    fechaVencimiento: date
    codigoSeguridad: int
    tipoTarjeta: str # Credito o Debito
    direccionTitular: str

# Esquema para editar tarjetas
class TarjetaUpdate(BaseModel):
    id: int
    nombreTitular: str
    numeroTarjeta: str
    fechaVencimiento: date
    codigoSeguridad: int
    direccionTitular: str
    tipoTarjeta: str  # Crédito o Débito

class PasajeroReserva(BaseModel):
    tipoDocumento: str
    numeroDocumento: str
    nombre: str
    apellido: str
    fechaNacimiento: date
    telefono: str
    correoElectronico: str
    genero: str
    nombreContacto: str
    correoContacto: str

class CompletarReserva(BaseModel):
    idVuelo: str
    clase: str  # ClaseEconomica o PrimeraClase
    cantidadPasajeros: int  # Cantidad de pasajeros (máximo 5)
    pasajeros: List[PasajeroReserva]

    class Config:
        from_attributes = True

# Esquema para que un cliente pueda seleccionar tiquetes
class SeleccionarTiquete(BaseModel):
    idVuelo: str
    numAsientos: int
    tipoClase: str  # ClaseEconomica o PrimeraClase
    tipoOperacion: str  # Comprar o Reservar

class TiqueteCarrito(BaseModel):
    clase: str
    precio: float
    fecha: date
    vuelo_id: str
    num_pasajeros: int

class AgregarACarrito(BaseModel):
    clase: str
    vuelo_id: str
    num_pasajeros: int

class PasajeroEditar(BaseModel):
    tipoDocumento: Optional[str]
    numeroDocumento: Optional[str]
    nombre: Optional[str]
    apellido: Optional[str]
    fechaNacimiento: Optional[date]
    telefono: Optional[str]
    correoElectronico: Optional[str]
    genero: Optional[str]
    nombreContacto: Optional[str]
    correoContacto: Optional[str]


class EditarReserva(BaseModel):
    idVuelo: str
    clase: str
    pasajeros: List[PasajeroEditar]

class Reserva(BaseModel):
    id: int
    numeroAsiento: Optional[str] = None
    clase: str
    precio: Optional[float] = None
    fecha: date
    estado: str
    numeroMaletas: int
    vuelo_id: str
    usuario_id: int

class AgregarMaleta(BaseModel):
    tipo1: int
    cantidad1: int
    tipo2: int
    cantidad2: int
    id_tiquete: int

class EditarMaleta(BaseModel):
    tipo1: Optional[int]
    cantidad1: Optional[int]
    tipo2: Optional[int]
    cantidad2: Optional[int]
    id_tiquete: int

class EliminarMaleta(BaseModel):
    id_tiquete: int

class ReservaResponse(BaseModel):
    id_reserva: int
    id_vuelo: str
    cantidad_pasajeros: int
    tipo_clase: str
    pasajeros: List[PasajeroReserva]

# Esquema para completar la información de un usuario en un vuelo en el carrito de compras
class CompletarInformacion(BaseModel):
    idVuelo: str
    clase: str
    pasajeros: List[PasajeroReserva]

#Esquema para pasar a carrito
class PasarACarrito(BaseModel):
    idVuelo: str
    clase: str

#Esquema para crear una promoción
class CrearPromocion(BaseModel):
    idVuelo: str
    precioClaseEconomica: Optional[int] = None 
    precioPrimeraClase: Optional[int] = None

class CrearMensajeForo(BaseModel):
    chat_id: int
    titulo: str
    mensaje: str
    archivos: Optional[List[str]] = None  # Lista de URLs de archivos opcionales

class ResponderMensajeForo(BaseModel):
    respuesta: str

#Esquema para obtener un vuelo por id de tiquete o por documento de pasajero
class VueloCheckInRapido(BaseModel):
    idTiquete: Optional[int] = None
    documentoPasajero: Optional[str] = None

class VueloCheckInIdentificacion(BaseModel):
    idVuelo: str
    clase: str

class CambiarSilla(BaseModel):
    idTiquete: int
    numeroAsiento: str

class CheckInPasajero(BaseModel):
    tipoDocumento: str
    numeroDocumento: str
    Nombres: str
    Apellidos: str

class CheckIn(BaseModel):
    pasajeros: List[CheckInPasajero]
    idVuelo: str
    clase: str