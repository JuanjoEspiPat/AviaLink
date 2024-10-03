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

# Hash de la cadenas
def hash(string: str):
    return _hash.bcrypt.hash(string)

# Lógica para obtener usuario por ID directamente en el endpoint
def get_usuario_by_id(db: Session, idUsuario: int):
    return db.query(_models.Usuario).filter(_models.Usuario.idUsuario == idUsuario).first()

# Crear un usuario root
def crear_root(db: Session = Depends(get_db)):
    cantidad_roots = db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.tipoUsuario == "Root").count()
    
    if cantidad_roots < 1:
        nuevo_usuario = _models.Root(
            nombreUsuario="root",
            contrasena=hash("root1234"),
            tipoUsuario='Root'
        )
    
        db.add(nuevo_usuario)
        db.commit()
        db.refresh(nuevo_usuario)

        print("Usuario root creado exitosamente")
    else:
        print("Ya existe un usuario root")


# Crear un nuevo usuario cliente
def crear_cliente(usuario: _schemas.UsuarioCreate, db: Session = Depends(get_db)):
    hashed_password = hash(usuario.contrasena)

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

#Crear un nuevo usuario administrador
def crear_administrador(usuario: _schemas.UsuarioCreate, db: Session = Depends(get_db)):
    hashed_password = hash(usuario.contrasena)

    nuevo_usuario = _models.Administrador(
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
        tipoUsuario='Administrador'               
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

    
# Cambiar contraseña
def cambiar_contrasena(datos_contrasena: _schemas.CambiarContrasena, usuario: _schemas.UsuarioLogin, db: Session):
    usuario_db = get_usuario_by_id(db, usuario.idUsuario)

    if usuario_db is None:
        raise HTTPException(status_code=400, detail="No tienes permisos para cambiar la contraseña de un usuario root")
    # Verificar si la contraseña actual es correcta
    if not usuario_db.verificar_contrasena(datos_contrasena.contrasena):
        raise HTTPException(status_code=400, detail="La contraseña actual es incorrecta")
    # Verificar que la nueva contraseña y su confirmación coinciden
    if datos_contrasena.nuevaContrasena != datos_contrasena.confirmarContrasena:
        raise HTTPException(status_code=400, detail="Las nuevas contraseñas no coinciden")
    # Verificar que la nueva contraseña no sea la misma que la actual
    if usuario_db.verificar_contrasena(datos_contrasena.nuevaContrasena):
        raise HTTPException(status_code=400, detail="La nueva contraseña no puede ser igual a la actual")

    usuario_db.contrasena = hash(datos_contrasena.nuevaContrasena)
    db.commit()
    db.refresh(usuario_db)

    return {"detail": "Contraseña cambiada correctamente"}
    
# Obtener un usuario por nombre de usuario
def get_usuario_by_nombre_usuario(db: Session, nombreUsuario: str):
    usuario = db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.nombreUsuario == nombreUsuario).first()
    return usuario


# Cambiar contraseña de un root
def cambiar_contrasena_root(datos_contrasena: _schemas.CambiarContrasenaRoot, usuario: _schemas.UsuarioLogin, db: Session):
    usuario_db = get_usuario_by_nombre_usuario(db, usuario.nombreUsuario)

    # Verificar si el usuario actual es un root
    if usuario_db is None or usuario_db.tipoUsuario != "Root":
        raise HTTPException(status_code=400, detail="No tienes permisos para cambiar la contraseña de otro usuario")
    # Verificar si el usuario root existe
    usuario_root = db.query(_models.Root).filter(_models.Root.nombreUsuario == datos_contrasena.nombreUsuario).first()
    if usuario_root is None:
        raise HTTPException(status_code=404, detail="Usuario root no encontrado")
    # Verificar si la contraseña actual es correcta
    if not usuario_root.verificar_contrasena(datos_contrasena.contrasena):
        raise HTTPException(status_code=400, detail="La contraseña actual es incorrecta")
    # Verificar que la nueva contraseña y su confirmación coinciden
    if datos_contrasena.nuevaContrasena != datos_contrasena.confirmarContrasena:
        raise HTTPException(status_code=400, detail="Las nuevas contraseñas no coinciden")
    # Verificar que la nueva contraseña no sea la misma que la actual
    if usuario_root.verificar_contrasena(datos_contrasena.nuevaContrasena):
        raise HTTPException(status_code=400, detail="La nueva contraseña no puede ser igual a la actual")
    
    usuario_root.contrasena = hash(datos_contrasena.nuevaContrasena)
    db.commit()
    db.refresh(usuario_root)

    return {"detail": "Contraseña cambiada correctamente"}

def eliminar_administrador(nombreUsuario: str, db: Session = Depends(get_db)):
    usuario = db.query(_models.Administrador).filter(_models.Administrador.nombreUsuario == nombreUsuario).first()
    
    if usuario is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    db.delete(usuario)
    db.commit()
    
    return {"detail": "Administrador eliminado correctamente"}

def editar_usuario(usuario: _schemas.EditarPerfil, usuario_actual: _schemas.UsuarioLogin, db: Session):
    usuario_db = get_usuario_by_id(db, usuario_actual.idUsuario)

    if usuario_db is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    if (usuario_db.nombre == usuario.nombre and
    usuario_db.apellido == usuario.apellido and
    usuario_db.fechaNacimiento == usuario.fechaNacimiento and
    usuario_db.lugarNacimiento == usuario.lugarNacimiento and
    usuario_db.genero == usuario.genero and
    usuario_db.direccionFacturacion == usuario.direccionFacturacion and
    usuario_db.foto == usuario.foto):
        raise HTTPException(status_code=400, detail="No se ha realizado ningún cambio")
    
    usuario_db.nombre = usuario.nombre
    usuario_db.apellido = usuario.apellido
    usuario_db.fechaNacimiento = usuario.fechaNacimiento
    usuario_db.lugarNacimiento = usuario.lugarNacimiento
    usuario_db.genero = usuario.genero
    usuario_db.direccionFacturacion = usuario.direccionFacturacion
    usuario_db.foto = usuario.foto

    db.commit()
    db.refresh(usuario_db)

    return {"detail": "Usuario editado correctamente"}