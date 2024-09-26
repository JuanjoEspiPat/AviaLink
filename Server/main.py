from fastapi import FastAPI, Depends, HTTPException, APIRouter, status, UploadFile
from typing import List
from sqlalchemy.orm import Session
import uvicorn
from fastapi.security import OAuth2PasswordRequestForm  
from fastapi.middleware.cors import CORSMiddleware
import models as _models
import schemas as _schemas
import database as _database
import services as _services 
import datetime
import jwt


# Iniciar la base de datos
_database.Base.metadata.create_all(bind=_database.engine)

app = FastAPI()

origins = [
    "http://localhost:5173",
]

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # Permitir estos orígenes
    allow_credentials=True,
    allow_methods=["*"],  # Permitir todos los métodos (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"],  # Permitir todos los headers
)

# Ruta para registrar un nuevo usuario
@app.post("/api/usuarios/", response_model=_schemas.UsuarioOut)
def crear_cliente(
    usuario: _schemas.UsuarioCreate, db: Session = Depends(_services.get_db)
):
    # Si hay un usuario con el mismo DNI
    db_usuario = db.query(_models.Cliente).filter(_models.Cliente.dni == usuario.dni).first()
    if db_usuario:
        raise HTTPException(status_code=400, detail="El usuario ya existe")
    
    # Si hay un usuario con el mismo correo electrónico
    db_usuario = db.query(_models.Cliente).filter(_models.Cliente.correoElectronico == usuario.correoElectronico).first()
    if db_usuario:
        raise HTTPException(status_code=400, detail="El correo electrónico ya está en uso")
    
    #Si hay un usuario con el mismo nombre de usuario
    db_usuario = db.query(_models.Cliente).filter(_models.Cliente.nombreUsuario == usuario.nombreUsuario).first()
    if db_usuario:
        raise HTTPException(status_code=400, detail="El nombre de usuario ya está en uso")


    usuario = _services.crear_cliente(usuario, db)

    return usuario

# Ruta para obtener un usuario por ID
@app.get("/api/usuarios/{idUsuario}", response_model=_schemas.UsuarioOut)
def obtener_usuario(idUsuario: int, db: Session = Depends(_services.get_db)):
    usuario = _services.get_usuario_by_id(db, idUsuario=idUsuario)
    
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    return usuario

# Ruta para generar un token
@app.post("/api/login")
def login(formato: OAuth2PasswordRequestForm = Depends(), 
    db: Session = Depends(_services.get_db) 
):  
    db_usuario = db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.nombreUsuario == formato.username).first()
    
    if not db_usuario or not db_usuario.verificar_contrasena(formato.password):
        raise HTTPException(status_code=400, detail="Usuario o contraseña incorrectos")
    return _services.crear_token(db_usuario)

# Ruta para subir imágenes
@app.post("/api/upload/")
async def subir_imagenes(imagen: UploadFile):
    try:
        url = _services.subir_imagen(imagen)
        return {
            "data": {
                "url": url
            }
        }
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Error inesperado: {str(e)}")

# Ruta para cerrar sesión
@app.post("/api/logout")
def logout(token: str = Depends(_services.oauth2_scheme), db: Session = Depends(_services.get_db)):
    payload =jwt.decode(token, _services.JWT_SECRET, algorithms=["HS256"])
    user_id = payload.get("sub")
    
    # Obtener el usuario
    user = db.query(_models.Usuario).filter(_models.Usuario.idUsuario == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    # Actualizar el tiempo de cierre de sesión
    user.last_logout_time = datetime.datetime.utcnow()
    db.commit()
    
    return {"message": "Sesión cerrada"}

# Ruta principal
@app.get("/api")
async def root():
    return {"message": "AviaLink"}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)

