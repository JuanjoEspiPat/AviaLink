from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date

# Esquema base que puede ser heredado por otros esquemas
class UsuarioGeneralBase(BaseModel):
    idUsuario: str
    tipoUsuario: Optional[str]

class UsuarioBase(UsuarioGeneralBase):
    nombre: str
    apellido: str
    dni: str
    fechaNacimiento: Optional[date] = None
    genero: Optional[str] = None
    correoElectronico: EmailStr
    direccionFacturacion: Optional[str] = None

# Esquema para crear un nuevo usuario
class UsuarioCreate(UsuarioBase):
    contrasena: str  # Necesitamos la contraseña al crear un usuario

# Esquema para autenticar usuarios (solo se necesita idUsuario y contraseña)
class UsuarioLogin(BaseModel):
    idUsuario: str
    contrasena: str
