import database as _database
import models as _models
import schemas as _schemas
import jwt as _jwt
import passlib.hash as _hash
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session

JWT_SECRET = "myjwtsecret"

def create_database():
    return _database.Base.metadata.create_all(bind= _database.engine)

# Dependencia para obtener la sesión de base de datos
def get_db():
    db = _database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Lógica para obtener usuario por ID directamente en el endpoint
def get_usuario_by_id(db: Session, idUsuario: int):
    return db.query(_models.Usuario).filter(_models.Usuario.idUsuario == idUsuario).first()

def crear_cliente(usuario: _schemas.UsuarioCreate, db: Session = Depends(get_db)):
    # Hash de la contraseña
    hashed_password = _hash.bcrypt.hash(usuario.contrasena)

    # Crear un nuevo usuario
    nuevo_usuario = _models.Cliente(
        nombreUsuario=usuario.nombreUsuario,
        contrasena=hashed_password,
        nombre=usuario.nombre,
        apellido=usuario.apellido,
        dni=usuario.dni,
        fechaNacimiento=usuario.fechaNacimiento,
        lugarNacimiento=usuario.lugarNacimiento,
        genero=usuario.genero,
        correoElectronico=usuario.correoElectronico,
        direccionFacturacion=usuario.direccionFacturacion,
        foto=usuario.foto,
        tipoUsuario='Cliente'  # Asignado automáticamente como Cliente             
    )
    
    db.add(nuevo_usuario)
    db.commit()
    db.refresh(nuevo_usuario)
    
    return nuevo_usuario

# Crear un token JWT
def crear_token(usuario: _models.Cliente):
    # Convertir manualmente el modelo a un diccionario compatible con Pydantic
    Obj_Usuario = _schemas.UsuarioLogin(
        nombreUsuario=usuario.nombreUsuario, 
        contrasena=usuario.contrasena
    )

    # Crear el token JWT
    token = _jwt.encode(Obj_Usuario.model_dump(), JWT_SECRET)

    return dict(access_token=token, token_type="bearer")
