from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
import passlib.hash as _hash
import uvicorn

import models as _models
import schemas as _schemas
import database as _database

# Iniciar la base de datos
_database.Base.metadata.create_all(bind=_database.engine)

app = FastAPI()

# Dependencia para obtener la sesión de base de datos
def get_db():
    db = _database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Lógica para obtener usuario por ID directamente en el endpoint
def get_usuario_by_id(db: Session, idUsuario: str):
    return db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.idUsuario == idUsuario).first()

# Ruta para registrar un nuevo usuario
@app.post("/usuarios/", response_model=_schemas.UsuarioOut)
def crear_usuario(usuario: _schemas.UsuarioCreate, db: Session = Depends(get_db)):
    db_usuario = get_usuario_by_id(db, idUsuario=usuario.idUsuario)
    if db_usuario:
        raise HTTPException(status_code=400, detail="El usuario ya existe")
    
    # Hash de la contraseña
    hashed_password = _hash.bcrypt.hash(usuario.contrasena)
    
    # Crear un nuevo usuario
    nuevo_usuario = _models.Usuario(
        idUsuario=usuario.idUsuario,
        contrasena=hashed_password,
        nombre=usuario.nombre,
        apellido=usuario.apellido,
        dni=usuario.dni,
        fechaNacimiento=usuario.fechaNacimiento,
        genero=usuario.genero,
        correoElectronico=usuario.correoElectronico,
        direccionFacturacion=usuario.direccionFacturacion,
        tipoUsuario='Usuario'
    )
    
    db.add(nuevo_usuario)
    db.commit()
    db.refresh(nuevo_usuario)
    
    return nuevo_usuario

# Ruta para autenticar usuarios (login)
@app.post("/login/")
def login(usuario: _schemas.UsuarioLogin, db: Session = Depends(get_db)):
    db_usuario = get_usuario_by_id(db, idUsuario=usuario.idUsuario)
    
    if not db_usuario:
        raise HTTPException(status_code=400, detail="Usuario no encontrado")
    
    if not _hash.bcrypt.verify(usuario.contrasena, db_usuario.contrasena):
        raise HTTPException(status_code=400, detail="Contraseña incorrecta")
    
    return {"message": "Login exitoso", "user": db_usuario.idUsuario}

# Ruta para obtener un usuario por ID
@app.get("/usuarios/{idUsuario}", response_model=_schemas.UsuarioOut)
def obtener_usuario(idUsuario: str, db: Session = Depends(get_db)):
    usuario = get_usuario_by_id(db, idUsuario=idUsuario)
    
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    return usuario

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
