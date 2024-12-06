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
import os
import jwt as _jwt
from fastapi.responses import RedirectResponse
from apscheduler.schedulers.background import BackgroundScheduler
import time


# Iniciar la base de datos
_database.Base.metadata.create_all(bind=_database.engine)

app = FastAPI()

origins = [
    "http://localhost:5173",
    "https://avia-link.vercel.app",
]

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # Permitir estos orígenes
    allow_credentials=True,
    allow_methods=["*"],  # Permitir todos los métodos (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"],  # Permitir todos los headers
)

# Ruta creación de usuarios root automáticamente
@app.on_event("startup")
async def startup_event():
    db = next(_services.get_db())  # Usa next para obtener la sesión
    try:
        _services.crear_root(db)  # Llama a la función para crear el usuario root
    finally:
        db.close()  # Asegúrate de cerrar la sesión al finalizar

# Función para ejecutar cada cierto tiempo
def actualizar_estado_vuelos():
    db = next(_services.get_db())
    try:
        _services.actualizar_estado_vuelos(db) # Llama a la función para actualizar el estado de los vuelos
        print("Estado de vuelos actualizado") 
    finally:
        db.close()

# Función para verificar que la mitad de asientos esten vendidos
def verificar_mitad_asientos_vendidos():
    db = next(_services.get_db())
    try:
        _services.verificar_mitad_asientos_vendidos(db) # Llama a la función para verificar la mitad de asientos vendidos
        print("Verificación de asientos vendidoss")
    finally:
        db.close()

# Configura el programador de tareas
scheduler = BackgroundScheduler()
scheduler.add_job(actualizar_estado_vuelos, 'interval', minutes=5)  # Cada 5 minutos
scheduler.add_job(verificar_mitad_asientos_vendidos, 'interval', minutes=5)  # Cada 5 minutos
scheduler.start()

# Asegura que el programador se cierre correctamente cuando la aplicación se detiene
@app.on_event("shutdown")
def shutdown_event():
    scheduler.shutdown()


# Ruta para registrar un nuevo usuario cliente
@app.post("/api/usuarios/")
async def crear_cliente(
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

# Ruta para registrar un nuevo usuario administrador
@app.post("/api/administrador/")
async def crear_administrador(
    usuario: _schemas.CrearAdministrador, db: Session = Depends(_services.get_db),
    usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual)
):
    usuario_db = _services.get_usuario_by_nombre_usuario(db, usuario_actual.nombreUsuario)
    if usuario_db.tipoUsuario != "Root":
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
    # Si hay un usuario con el mismo correo electrónico
    db_usuario = db.query(_models.Usuario).filter(_models.Usuario.correoElectronico == usuario.correoElectronico).first()
    if db_usuario:
        raise HTTPException(status_code=400, detail="El correo electrónico ya está en uso")
    #Si hay un usuario con el mismo nombre de usuario
    db_usuario = db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.nombreUsuario == usuario.nombreUsuario).first()
    if db_usuario:
        raise HTTPException(status_code=400, detail="El nombre de usuario ya está en uso")
    #Verificar si algún otro usuario tiene el mismo dni
    db_usuario = db.query(_models.Usuario).filter(_models.Usuario.dni == usuario.dni).first()
    if db_usuario:
        raise HTTPException(status_code=400, detail="El DNI ya está en uso")

    usuario = _services.crear_administrador(usuario, db)
    return usuario

# Ruta para obtener todos los usuarios administradores
@app.get("/api/administradores/")
async def obtener_administradores(db: Session = Depends(_services.get_db), usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual)):
    usuario_db = _services.get_usuario_by_nombre_usuario(db, usuario_actual.nombreUsuario)
    if usuario_db.tipoUsuario != "Root":
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")

    administradores = _services.get_administradores(db)
    return administradores

# Ruta para completar registro un administrador
@app.post("/api/administrador/completar_registro")
async def completar_registro_administrador(
    datos: _schemas.CompletarRegistroAdministrador, 
    db: Session = Depends(_services.get_db),
    usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual)
):
    usuario_db = _services.get_usuario_by_id(db, usuario_actual.idUsuario)
    if usuario_db == None:
        raise HTTPException(status_code=400, detail="No tienes permisos para realizar esta acción")

    if usuario_db.tipoUsuario != "Administrador":
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")

    return _services.completar_registro_administrador(datos, usuario_actual, db)

# Ruta para verificar si ya ha hecho el registro un administrador
@app.get("/api/administrador/verificar_registro")
async def verificar_registro_administrador(
    id_usuario = int,
    db: Session = Depends(_services.get_db)
):
    usuario_db = _services.get_usuario_by_id(db, id_usuario)
    
    if (usuario_db.nombre != None and usuario_db.apellido != None and
    usuario_db.dni != None and usuario_db.fechaNacimiento != None and 
    usuario_db.lugarNacimiento != None and usuario_db.genero != None and
    usuario_db.direccionFacturacion != None):
        return {"mensaje": "Ya completaste tu registro"}
    else:
        return {"mensaje": "Aún no has completado tu registro"}

# Ruta para obtener un usuario por ID
@app.get("/api/usuarios/{idUsuario}")
async def obtener_usuario_id(idUsuario: int, db: Session = Depends(_services.get_db)):
    usuario = _services.get_usuario_by_id(db, idUsuario=idUsuario)
    
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    return usuario

# Ruta para generar un token
@app.post("/api/token")
async def generar_token(formato: OAuth2PasswordRequestForm = Depends(), 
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
    
#Ruta para eliminar imágenes 
@app.delete("/api/borrar_imagen/{public_id}")
async def eliminar_imagen(public_id: str):
    try:
        return _services.eliminar_imagen(public_id)
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error inesperado: {str(e)}")


# Ruta para obtener el usuario actual
@app.get("/api/usuario/yo")
async def obtener_usuario_actual(usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual)):
    db = next(_services.get_db())
    usuario_db = db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.nombreUsuario == usuario.nombreUsuario).first()
    return usuario_db

# Ruta para cambiar contraseña tanto administrador como cliente
@app.post("/api/usuario/cambiar_contrasena")
async def cambiar_contrasena(
    datos_contrasena: _schemas.CambiarContrasena,
    usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
    db: Session = Depends(_services.get_db)
):
    return _services.cambiar_contrasena(datos_contrasena, usuario, db)

# Ruta para cambiar contraseña de root
@app.post("/api/root/cambiar_contrasena")
async def cambiar_contrasena_root(
    datos_contrasena: _schemas.CambiarContrasenaRoot,
    usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
    db: Session = Depends(_services.get_db)
):
    return _services.cambiar_contrasena_root(datos_contrasena, usuario, db)

# Ruta para eliminar un administrador
@app.delete("/api/administrador/{nombreUsuario}")
async def eliminar_administrador(
    usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual), 
    nombreUsuario: str = None,
    db: Session = Depends(_services.get_db)
):
    usuario_model = _services.get_usuario_by_nombre_usuario(db, usuario.nombreUsuario) # Root iniciado
    usuario_para_eliminar = _services.get_usuario_by_nombre_usuario(db, nombreUsuario) # Administrador a eliminar
    if usuario_model.tipoUsuario == "Root":
        mensaje = _services.eliminar_administrador(nombreUsuario, db)
        return {"usuario": usuario_para_eliminar, "mensaje": mensaje}
    else:
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
    
    
# Ruta para editar información personal tanto de clientes como de administradores
@app.put("/api/usuario/editar") 
async def editar_usuario(
    usuario: _schemas.EditarPerfil, 
    usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual), 
    db: Session = Depends(_services.get_db)
):
    usuario_db = _services.get_usuario_by_nombre_usuario(db, usuario_actual.nombreUsuario)

    if usuario_db.tipoUsuario == "Root":
        raise HTTPException(status_code=403, detail="No puedes realizar esta acción, ya que eres usuario root")

    return {"usuario":usuario_db, "mensaje":_services.editar_usuario(usuario, usuario_actual, db)}   

# Ruta para recuperar la contraseña
@app.post("/api/enviar_correo_recuperar_contrasena")
async def enviar_correo(
    datos: _schemas.RecuperarContrasena,
    db: Session = Depends(_services.get_db)
):
    return _services.recuperar_contrasena(datos, db)

JWT_SECRET = os.getenv("JWT_SECRET", "secret")  

@app.get("/api/recuperar_contrasena/{token}")
async def recuperar_contrasena_token(token: str):
    try:
        # Verificar y decodificar el token usando la misma clave secreta
        payload = _jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        # Redirigir a la página de recuperación de contraseña
        url = f"{origins[0]}/recuperar_contraseña?recuperar={token}"
        return RedirectResponse(url=url)
    except _jwt.ExpiredSignatureError:
        raise HTTPException(status_code=400, detail="El token ha expirado")
    except _jwt.InvalidTokenError:
        raise HTTPException(status_code=400, detail="Token inválido")
    
@app.post("/api/guardar_nueva_contrasena/{token}")
async def guardar_nueva_contrasena(
    datos: _schemas.NuevaContrasena,
    db: Session = Depends(_services.get_db)
):
    # Verificar si el token está presente
    if not datos.token:
        raise HTTPException(status_code=400, detail="Token no proporcionado")
    
    try:
        payload = _jwt.decode(datos.token, JWT_SECRET, algorithms=["HS256"])
        nombreUsuario = payload.get("nombreUsuario")
        
        if not nombreUsuario:
            raise HTTPException(status_code=400, detail="Token inválido: falta información")

        usuario_db = _services.get_usuario_by_nombre_usuario(db, nombreUsuario)
        
        if not usuario_db:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")

        mensaje = _services.guardar_nueva_contrasena(datos, db)
        return mensaje

    except _jwt.ExpiredSignatureError:
        raise HTTPException(status_code=400, detail="El token ha expirado")
    except _jwt.InvalidTokenError:
        raise HTTPException(status_code=400, detail="Token inválido")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error inesperado: {str(e)}")
    
@app.post("/api/cambiar_nombre_usuario_root")
async def cambiar_nombre_usuario_root(
    usuario: _schemas.CambiarNombreUsuario,
    usuarioactual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
    db: Session = Depends(_services.get_db)
):
    usuario_db = _services.get_usuario_by_nombre_usuario(db, usuarioactual.nombreUsuario)

    #Buscar si algún usuario tiene el mismo nombre de usuario
    usuario_igual = db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.nombreUsuario == usuario.nuevoUsuario).first()
    if usuario_igual:
        raise HTTPException(status_code=400, detail="El nombre de usuario ya está en uso") 

    #Verificar si el usuario root va a modificar datos de otro usuario, en caso de que sea así, no se permite
    verificacion_usuario_a_cambiar = db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.nombreUsuario == usuario.usuarioActual).first()
    if verificacion_usuario_a_cambiar and verificacion_usuario_a_cambiar.tipoUsuario != "Root":
        raise HTTPException(status_code=403, detail="No puedes modificar datos de otros usuarios si eres usuario root")

    if usuario_db.tipoUsuario != "Root":
        raise HTTPException(status_code=403, detail="No puedes realizar esta acción, ya que no eres un usuario root")

    if usuario.nuevoUsuario != usuario.confirmarUsuario:
        raise HTTPException(status_code=400, detail="El nuevo nombre de usuario y la confirmación no coinciden")
    
    if usuario.nuevoUsuario == usuario_db.nombreUsuario:
        raise HTTPException(status_code=403, detail="El nuevo nombre de usuario no puede ser igual al nombre de usuario actual")

    return _services.cambiar_id_root(usuario, usuarioactual, db)

# Ruta para generar códigos
@app.get("/api/generar_codigo")
async def generar_codigo(
    db: Session = Depends(_services.get_db)
):
    return _services.generar_codigo_vuelo(db)


#Ruta para crear vuelos  
@app.post("/api/vuelos/")
async def crear_vuelo(
    datos: _schemas.CrearVuelo,
    usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
    db: Session = Depends(_services.get_db)
):
    usuario_db = _services.get_usuario_by_nombre_usuario(db, usuario_actual.nombreUsuario)
    
    try:
        if usuario_db == None:
            raise HTTPException(status_code=400, detail="Usuario no encontrado")
        if usuario_db.tipoUsuario != "Administrador":
            raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
        if datos.tipoVuelo != "Nacional" and datos.tipoVuelo != "Internacional":
            raise HTTPException(status_code=400, detail="Tipo de vuelo no válido")
        if usuario_db.tipoUsuario == "Administrador":
            vuelo_creado = _services.crear_vuelo(datos, db)
            return vuelo_creado
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error inesperado: {str(e)}")

#Ruta para editar vuelos
@app.put("/api/editar_vuelo")
async def editar_vuelo(
    datos: _schemas.EditarVuelo,
    usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
    db: Session = Depends(_services.get_db)
):
    usuario_db = _services.get_usuario_by_nombre_usuario(db, usuario_actual.nombreUsuario)
    
    try:
        if usuario_db == None:
            raise HTTPException(status_code=400, detail="Usuario no encontrado")
        if usuario_db.tipoUsuario != "Administrador":
            raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
        if usuario_db.tipoUsuario == "Administrador":
            vuelo_editado = _services.editar_vuelo(datos, db)
            return vuelo_editado
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error inesperado: {str(e)}")

# Ruta para observar los vuelos creados
@app.get("/api/lista_vuelos")
def lista_vuelos(db: Session = Depends(_services.get_db)):
    return _services.obtener_vuelos(db)

# Ruta para buscar vuelos
@app.post("/api/buscar_vuelos")
def buscar_vuelos(datos: _schemas.BuscarVuelo, 
                  db: Session = Depends(_services.get_db)):
    return _services.buscar_vuelos(datos, db)

# Ruta para devolver el número de vuelos actuales
@app.get("/api/numero_vuelos")
def numero_vuelos(db: Session = Depends(_services.get_db)):
    return _services.numero_vuelos(db)

#Ruta para llamar a la api de calculo de tiempo de vuelo
@app.get("/api/tiempo-vuelo")
def obtener_tiempo_vuelo(origen: str, destino: str):
    try:
        coords_origen = _services.obtener_coordenadas(origen)
        coords_destino = _services.obtener_coordenadas(destino)

        if coords_origen == coords_destino:
            raise HTTPException(status_code=400, detail="El origen y el destino no pueden ser iguales.")

        tiempo_vuelo = _services.calcular_tiempo_vuelo(coords_origen, coords_destino)

        return {
            "tiempo_vuelo_horas": tiempo_vuelo
        }
    
    except HTTPException as e:
        raise e
    except Exception as e:
        # Manejo de errores inesperados
        raise HTTPException(status_code=500, detail=str(e))

#Ruta para obtener un vuelo específico
@app.get("/api/vuelo/{idVuelo}")
def obtener_vuelo(idVuelo: str, db: Session = Depends(_services.get_db)):
    return _services.obtener_vuelo(idVuelo, db)

@app.delete("/api/cancelar_vuelo")
async def cancelar_vuelo(idVuelo: str, motivo: str, db: Session = Depends(_services.get_db)):
    return _services.cancelar_vuelo(idVuelo, motivo, db)

# Ruta para que el cliente elija su forma de reprogramación
@app.get("/api/cancelacion_vuelo/{token}")
async def cancelacion_vuelo_token(token: str):
    try:
        # Verificar y decodificar el token usando la misma clave secreta
        payload = _jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        # Redirigir a la página de recuperación de contraseña
        url = f"{origins[0]}/reintegracion_vuelo?recuperar={token}"
        return RedirectResponse(url=url)
    except _jwt.ExpiredSignatureError:
        raise HTTPException(status_code=400, detail="El token ha expirado")
    except _jwt.InvalidTokenError:
        raise HTTPException(status_code=400, detail="Token inválido")

# Ruta para que el cliente agrege sus tarjetas de credito o debito
@app.post("/api/agregar_tarjeta")
def agregar_tarjeta(datos: _schemas.AgregarTarjeta, 
                    usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                    db: Session = Depends(_services.get_db)):
    usuario_db = _services.get_usuario_by_nombre_usuario(db, usuario_actual.nombreUsuario)
    
    if usuario_db.tipoUsuario != "Cliente":
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
    if datos.tipoTarjeta != "Credito" and datos.tipoTarjeta != "Debito":
        raise HTTPException(status_code=400, detail="Tipo de tarjeta no válido")
    
    return _services.agregar_tarjeta(datos, usuario_actual, db)

# Ruta para suscribirse al canal de noticias
@app.get("/api/suscribirse_noticias")
def suscribirse_canal_noticias(usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual), db: Session = Depends(_services.get_db)):
    return _services.suscribirse_canal_noticias(usuario, db)

# Ruta para verificar si un usuario está suscrito al canal de noticias
@app.get("/api/verificar_suscripcion")
def verificar_suscripcion(usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual), db: Session = Depends(_services.get_db)):
    return _services.verificar_suscripcion(usuario, db)
    
# Ruta para eliminar tarjetas
@app.delete("/api/eliminar_tarjeta")
def eliminar_tarjeta(numero_tarjeta: str, 
                     usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                     db: Session = Depends(_services.get_db)):
    return _services.eliminar_tarjeta(numero_tarjeta, usuario_actual, db)

# Ruta para editar tarjetas
@app.put("/api/editar_tarjeta")
def editar_tarjeta(tarjeta_data: _schemas.TarjetaUpdate,
                   usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                   db: Session = Depends(_services.get_db)):
    return _services.editar_tarjeta(tarjeta_data, usuario_actual, db)

# Ruta para obtener el saldo de las tarjetas
@app.get("/api/saldo_tarjetas")
def obtener_saldo_tarjetas(usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                           db: Session = Depends(_services.get_db)):
    return _services.obtener_saldo_tarjetas(usuario_actual, db)

# Ruta para obtener las tarjetas de un usuario
@app.get("/api/tarjetas")
def obtener_tarjetas(usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                     db: Session = Depends(_services.get_db)):
    return _services.obtener_tarjetas(usuario_actual, db)

# Ruta para obtener una tarjeta
@app.get("/api/tarjeta")
def obtener_tarjeta(id: int,
                    usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                    db: Session = Depends(_services.get_db)):
    return _services.obtener_tarjeta(id, usuario_actual, db)

# Ruta para seleccionar tiquetes
@app.post("/api/seleccionar_tiquetes")
def seleccionar_tiquete(datos: _schemas.SeleccionarTiquete, 
                         usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                         db: Session = Depends(_services.get_db)):
    return _services.seleccionar_tiquete(datos, usuario_actual, db)

# Ruta para completar datos de reserva
@app.post("/api/completar_reserva")
def completar_reserva(datos: _schemas.CompletarReserva, 
                      usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                      db: Session = Depends(_services.get_db)):
    return _services.completar_reserva(datos, usuario_actual, db)

# Ruta para agregar tiquetes al carrito de compras
@app.post("/api/agregar_a_carrito")
def agregar_a_carrito(datos: _schemas.AgregarACarrito, 
                      usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                      db: Session = Depends(_services.get_db)):
    return _services.agregar_a_carrito(datos, usuario_actual, db)

# Ruta para eliminar tiquetes del carrito de compras
@app.delete("/api/eliminar_carrito")
def eliminar_del_carrito(vuelo_id: str, clase: str, 
                         usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                         db: Session = Depends(_services.get_db)):
    return _services.eliminar_del_carrito(vuelo_id, clase, usuario_actual, db)

# Ruta para ver el carrito de compras
@app.get("/api/ver_carrito")
def ver_carrito(usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                db: Session = Depends(_services.get_db)):
    return _services.ver_carrito(usuario_actual, db)

# Ruta para editar una reserva de tiquetes
@app.put("/api/editar_reserva")
def editar_reserva(datos: _schemas.EditarReserva,
                   usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                   db: Session = Depends(_services.get_db)):
    return _services.editar_reserva(datos, usuario_actual, db)

# Ruta para eliminar una reserva de tiquetes
@app.delete("/api/eliminar_reserva")
def eliminar_reserva(id_vuelo: str,
                     clase: str,
                     usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                     db: Session = Depends(_services.get_db)):
    return _services.eliminar_reserva(id_vuelo, clase, usuario_actual, db)

# Ruta para ver todas las reservas realizadas
@app.get("/api/mis_reservas")
def mis_reservas(usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                 db: Session = Depends(_services.get_db)):
    return _services.mis_reservas(usuario_actual, db)

# Ruta para agregar maletas
@app.post("/api/agregar_maleta")
def agregar_maleta(datos: _schemas.AgregarMaleta,
                   db: Session = Depends(_services.get_db)):
    if datos.tipo1 < 1 or datos.tipo1 > 2 or datos.tipo2 < 1 or datos.tipo2 > 2: 
        raise HTTPException(status_code=400, detail="Tipo de maleta no válido")
    if datos.cantidad1 < 0 or datos.cantidad2 < 0:
        raise HTTPException(status_code=400, detail="Cantidad de maletas no válida")
    if datos.cantidad1 > 2 or datos.cantidad2 > 2:
        raise HTTPException(status_code=400, detail="No puedes agregar más de 2 maletas por tipo")

    return _services.agregar_maleta(datos, db)

# Ruta para editar maletas
@app.put("/api/editar_maleta")
def editar_maleta(datos: _schemas.EditarMaleta,
                  db: Session = Depends(_services.get_db)):
    if datos.tipo1 < 1 or datos.tipo1 > 2 or datos.tipo2 < 1 or datos.tipo2 > 2:
        raise HTTPException(status_code=400, detail="Tipo de maleta no válido")
    if datos.cantidad1 < 0 or datos.cantidad2 < 0:
        raise HTTPException(status_code=400, detail="Cantidad de maletas no válida")
    if datos.cantidad1 > 2 or datos.cantidad2 > 2:
        raise HTTPException(status_code=400, detail="No puedes agregar más de 2 maletas por tipo")

    return _services.editar_maleta(datos, db)

# Ruta para eliminar maletas
@app.delete("/api/eliminar_maleta")
def eliminar_maleta(id_tiquete: int, db: Session = Depends(_services.get_db)):
    return _services.eliminar_maleta(id_tiquete, db)

# Lista de maletas 
@app.get("/api/maletas")
def maletas(id_tiquete: int, db: Session = Depends(_services.get_db)):
    return _services.maletas(id_tiquete, db)

# Lista de tiquetes para un usuario
@app.get("/api/tiquetes_usuario")
def tiquetes_usuario(usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                      db: Session = Depends(_services.get_db)):
    return _services.obtener_tiquetes(usuario_actual, db)

# Lista de tiquetes para un vuelo
@app.get("/api/tiquetes_vuelo")
def tiquetes_usuario_vuelo(id_vuelo: str, usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual), db: Session = Depends(_services.get_db)):
    return _services.obtener_tiquetes_vuelo(id_vuelo, usuario, db)

# Ruta para comprar todos los vuelos del carrito
@app.post("/api/comprar_tiquetes")
def comprar_todo_carrito(id_tarjeta: int, usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                     db: Session = Depends(_services.get_db)):
    return _services.comprar_todo_carrito(id_tarjeta, usuario_actual, db)

#Ruta para obtener el historial de compras de un usuario
@app.get("/api/historial_compras")
def historial_compras(usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                      db: Session = Depends(_services.get_db)):
    return _services.historial_compras(usuario_actual, db)

# Obtener los vuelos en el carrito de un usuario
@app.get("/api/vuelos_carrito")
def vuelos_carrito(usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                   db: Session = Depends(_services.get_db)):
    return _services.vuelos_carrito(usuario_actual, db)

# Ver que vuelos en el carrito tienen completa la información de reserva
@app.get("/api/verificar_informacion_completa")
def verificar_informacion_completa(id_vuelo: str, 
                                   clase: str,
                                   usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                                   db: Session = Depends(_services.get_db)):
    return _services.verificar_informacion_completa(id_vuelo, clase, usuario_actual, db)

# Ruta para obtener una reserva específica
@app.get("/api/reserva/{id_reserva}", response_model=_schemas.ReservaResponse)
def obtener_reserva(id_reserva: int, 
                    usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual), 
                    db: Session = Depends(_services.get_db)):
    return _services.obtener_reserva(id_reserva, usuario_actual, db)

@app.get("/api/reintegracion_vuelo/{id_vuelo_cancelado}")
async def reintegracion_vuelo(id_vuelo_cancelado: str, usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual), db: Session = Depends(_services.get_db)):
    return _services.reintegracion_vuelo(id_vuelo_cancelado, usuario_actual, db)

@app.post("/api/confirmar_reubicacion")
async def confirmar_reubicacion(id_vuelo_nuevo: str, id_tiquete: int, db: Session = Depends(_services.get_db)):
    return _services.confirmar_reubicacion(id_vuelo_nuevo, id_tiquete, db)

#Ruta para completar información de un vuelo en el carrito de compras
@app.post("/api/completar_información_carrito")
def completar_información_carrito(datos: _schemas.CompletarInformacion, 
                                usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                                db: Session = Depends(_services.get_db)):
    return _services.completar_información_carrito(datos, usuario_actual, db)

# Ruta pasar de reserva a carrito
@app.post("/api/pasar_a_carrito")
def pasar_a_carrito(datos: _schemas.PasarACarrito,
                    usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                    db: Session = Depends(_services.get_db)):
    return _services.pasar_a_carrito(datos, usuario_actual, db)

# Ruta para obtener información de un pasajero
@app.get("/api/pasajero/{id_pasajero}")
def obtener_pasajero(id_pasajero: int, db: Session = Depends(_services.get_db)):
    return _services.obtener_pasajero(id_pasajero, db)

# Ruta para obtener el precio de una maleta según su tipo
@app.get("/api/precio_maleta/{tipo}")
def precio_maleta(tipo: int, db: Session = Depends(_services.get_db)):
    return _services.obtener_precio_maleta(tipo, db)

# Obtener precio de un tiquete
@app.get("/api/precio_tiquete")
def precio_tiquete(id_tiquete: int, db: Session = Depends(_services.get_db)):
    return _services.obtener_precio_tiquete(id_tiquete, db)

# Obtener precio de todos los tiquetes de un vuelo
@app.get("/api/precio_total_carrito")
def precio_total_carrito(usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                         db: Session = Depends(_services.get_db)):
    return _services.precio_total_carrito(usuario_actual, db)

# Obtener total de las maletas de todos los tiquetes del carrito
@app.get("/api/precio_total_maletas")
def precio_total_maletas(usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
                         db: Session = Depends(_services.get_db)):
    return _services.precio_total_maletas(usuario_actual, db)

# Verificar si agregó maletas
@app.get("/api/verificar_maletas")
def verificar_maletas(id_vuelo: str, clase: str, usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual), db: Session = Depends(_services.get_db)):
    return _services.verificar_maletas(id_vuelo, clase, usuario_actual, db)

# Obtener todos los pasajeros de un vuelo y una clase para un usuario
@app.get("/api/pasajeros_vuelo")
def pasajeros_vuelo(id_vuelo: str, clase: str, usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual), db: Session = Depends(_services.get_db)):
    return _services.pasajeros_vuelo(id_vuelo, clase, usuario_actual, db)

# Ruta para obtener los vuelos programados
@app.get("/api/vuelos_programados")
def vuelos_programados(db: Session = Depends(_services.get_db)):
    return _services.vuelos_programados(db)

# Ruta para obtener los tiquetes disponibles de un vuelo de una promoción
@app.get("/api/tiquetes_promocion")
def tiquetes_promocion(idVuelo: str, clase: str, db: Session = Depends(_services.get_db)):
    return _services.tiquetes_promocion(idVuelo, clase, db)

#Ruta para obtener todos los vuelos que hayan sido promocionados
@app.get("/api/vuelos_promocionados")
def vuelos_promocionados(db: Session = Depends(_services.get_db)):
    return _services.vuelos_promocionados(db)

# Ruta para cancelar una compra y devolver el dinero al medio de pago
@app.delete("/api/cancelar_compra/{id_vuelo}/{clase}")
async def cancelar_compra(id_vuelo: str, clase: str, usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual), db: Session = Depends(_services.get_db)):
    return _services.cancelar_compra(id_vuelo, clase, usuario_actual, db)

# Ruta para obtener información de vuelo por número de tiquete
@app.post("/api/vuelo_tiquete")
def vuelo_checkin_rapido(datos: _schemas.VueloCheckInRapido, db: Session = Depends(_services.get_db)):
    return _services.vuelo_checkin_rapido(datos, db)

# Verificar si los pasajeros del checkin rápido ya cambiaron su silla
@app.post("/api/verificar_cambio_silla")
def verificar_cambio_silla(datos: _schemas.VueloCheckInRapido, db: Session = Depends(_services.get_db)):
    return _services.verificar_cambio_silla(datos, db)

@app.post("/api/vuelo_checkin_identificacion")
def vuelo_checkin_identificacion(datos: _schemas.VueloCheckInIdentificacion, db: Session = Depends(_services.get_db), usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual)):
    return _services.vuelo_checkin_identificacion(datos, db, usuario_actual)

#Ruta para crear un foro
@app.post("/api/foro/")
async def crear_foro(
    usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
    db: Session = Depends(_services.get_db)
):
    if usuario.tipoUsuario != "Cliente":
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
    return _services.crear_foro(usuario, db)

@app.post("/api/foro_mensaje/")
async def crear_mensaje_foro(
    mensaje: _schemas.CrearMensajeForo,
    usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
    db: Session = Depends(_services.get_db)
):
    if usuario.tipoUsuario != "Cliente":
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
    return _services.crear_mensaje_foro(usuario, mensaje, db)

#Obtener todos los mensajes de un foro
@app.get("/api/foro/{id_foro}")
async def obtener_mensajes_foro(
    id_foro: int,
    usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
    db: Session = Depends(_services.get_db)
):
    return _services.obtener_mensajes_foro(id_foro, usuario, db)

@app.post("/api/foro/{id_mensaje}/respuesta")
async def responder_mensaje_foro(
    id_mensaje: int,
    respuesta: _schemas.ResponderMensajeForo,
    db: Session = Depends(_services.get_db),
    usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual)
):
    return _services.responder_mensaje_foro(id_mensaje, respuesta, db, usuario)

# Verificar si el mensaje respuesta último es de un administrador
@app.get("/api/verificar_administrador_respuesta/{id_mensaje}")
async def verificar_administrador_respuesta(id_mensaje: int, db: Session = Depends(_services.get_db)):
    return _services.verificar_administrador_respuesta(id_mensaje, db)

#Obtener todos los foros del usuario
@app.get("/api/foros")
async def obtener_foros(
    usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
    db: Session = Depends(_services.get_db)
):
    return _services.obtener_foros(usuario, db)

# Ruta para cerrar un foro
@app.delete("/api/foro/{id_foro}")
async def cerrar_foro(
    id_foro: int,
    usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
    db: Session = Depends(_services.get_db)
):
    return _services.cerrar_foro(id_foro, usuario, db)

@app.post("/api/foro/subir_archivo/")
async def subir_archivo(file: UploadFile):
    return {"url": _services.subir_archivo(file)}

# Obtener todos los foros desactivados de un usuario
@app.get("/api/foros_desactivados")
async def obtener_foros_desactivados(
    usuario: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual),
    db: Session = Depends(_services.get_db)
):
    return _services.obtener_foros_desactivados(usuario, db)

# Cambiar silla
@app.put("/api/cambiar_silla")
def cambiar_silla(datos: _schemas.CambiarSilla, db: Session = Depends(_services.get_db)):
    return _services.cambiar_silla(datos, db)

# Verificar cambio de silla por identificación
@app.post("/api/verificar_cambio_silla_identificacion")
def verificar_cambio_silla_identificacion(datos: _schemas.VueloCheckInIdentificacion, db: Session = Depends(_services.get_db), usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual)):
    return _services.verificar_cambio_silla_identificacion(datos, db, usuario_actual)

# Ruta para hacer el checkin cualquiera de los dos metodos
@app.post("/api/checkin")
def checkin(datos: _schemas.CheckIn, db: Session = Depends(_services.get_db)):
    return _services.checkin(datos, db)

# Ruta para obtener vuelos recomendados
@app.get("/api/vuelos_recomendados")
def vuelos_recomendados(usuario_actual: _schemas.UsuarioLogin = Depends(_services.get_usuario_actual), db: Session = Depends(_services.get_db)):
    return _services.vuelos_recomendados(usuario_actual, db)

# Lista de asientos de un vuelo
@app.get("/api/asientos_vuelo")
def asientos_vuelo(id_vuelo: str, db: Session = Depends(_services.get_db)):
    return _services.asientos_vuelo(id_vuelo, db)

# Ruta principal
@app.get("/api")
async def root():
    return {"message": "AviaLink"}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
