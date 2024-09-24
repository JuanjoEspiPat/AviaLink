from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date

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
    foto: Optional[bytes] = None

# Esquema para crear un nuevo usuario
class UsuarioCreate(UsuarioBase):
    contrasena: str  # Necesitamos la contraseña al crear un usuario

    class Config:
        from_attributes = True

# Esquema para autenticar usuarios (solo se necesita idUsuario y contraseña)
class UsuarioLogin(BaseModel):
    nombreUsuario:str 
    contrasena: str

# Esquema para representar un usuario (salida)
class UsuarioOut(UsuarioBase):
    nombreUsuario: str
    tipoUsuario: str

    class Config:
        from_attributes = True