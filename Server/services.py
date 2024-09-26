import database as _database
import models as _models
import schemas as _schemas
import jwt as _jwt
import passlib.hash as _hash
from fastapi import FastAPI, Depends, HTTPException, UploadFile, status
from sqlalchemy.orm import Session
from dotenv import load_dotenv
import os
import cloudinary
from cloudinary.uploader import upload
from typing import List
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer

# Cargar las variables del archivo .env
load_dotenv()

JWT_SECRET = os.getenv("JWT_SECRET")

# Configuración de Cloudinary para imagenes
cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True  
)

# Subir una imagen a Cloudinary
def subir_imagen(file: UploadFile):
    try:
        file_content = file.file.read()
        
        result = cloudinary.uploader.upload(file_content)
        # Retornar tanto la URL como el public_id
        return {"url": result['url'], "public_id": result['public_id']}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al subir imágenes: {str(e)}")

# Eliminar una imagen de Cloudinary
def eliminar_imagen(public_id: str):
    try:
        result = cloudinary.uploader.destroy(public_id)
        if result.get("result") != "ok":
            raise HTTPException(status_code=400, detail="Error al eliminar la imagen")
        return {"detail": "Imagen eliminada correctamente"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al eliminar la imagen: {str(e)}")


# Crear la base de datos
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

# Crear un nuevo usuario
def crear_cliente(usuario: _schemas.UsuarioCreate, db: Session = Depends(get_db)):
    hashed_password = _hash.bcrypt.hash(usuario.contrasena)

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
        tipoUsuario='Cliente'               
    )
    
    db.add(nuevo_usuario)
    db.commit()
    db.refresh(nuevo_usuario)
    
    return nuevo_usuario

# Crear un token JWT
def crear_token(usuario: _models.Cliente):
    Obj_Usuario = _schemas.UsuarioLogin(
        idUsuario=usuario.idUsuario,
        nombreUsuario=usuario.nombreUsuario
    )

    token = _jwt.encode(Obj_Usuario.model_dump(), JWT_SECRET)

    return dict(access_token=token, token_type="bearer")


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/token")

# Obtener el usuario actual
def get_usuario_actual(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = _jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        idUsuario = payload.get("idUsuario")
        
        if idUsuario is None:
            raise HTTPException(status_code=401, detail="No autorizado")
        
        usuario = db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.idUsuario == idUsuario).first()
        
        if usuario is None:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")

        return _schemas.UsuarioLogin(idUsuario=usuario.idUsuario, nombreUsuario=usuario.nombreUsuario)
    
    except _jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="El token ha expirado")
    
    except _jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")

    
