from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date

# Esquema base que puede ser heredado por otros esquemas
class UsuarioGeneralBase(BaseModel):
    idUsuario: str
    tipoUsuario: str

class UsuarioBase(UsuarioGeneralBase):
    nombre: str
    apellido: str
    dni: str
    fechaNacimiento: date
    genero: str # Hombre, Mujer, Otro
    correoElectronico: EmailStr
    direccionFacturacion: str

# Esquema para crear un nuevo usuario
class UsuarioCreate(UsuarioBase):
    contrasena: str  # Necesitamos la contraseña al crear un usuario

# Esquema para autenticar usuarios (solo se necesita idUsuario y contraseña)
class UsuarioLogin(BaseModel):
    idUsuario: str
    contrasena: str

# Esquema para representar un usuario (salida)
class UsuarioOut(UsuarioBase):
    idUsuario: str
    tipoUsuario: str

    class Config:
        orm_mode = True