import database as _database
import models as _models
import schemas as _schemas
import jwt as _jwt
import passlib.hash as _hash
from fastapi import FastAPI, Depends, HTTPException, UploadFile, status
from sqlalchemy.orm import Session, aliased
from dotenv import load_dotenv
import os
import cloudinary
from cloudinary.uploader import upload
from typing import List
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
import smtplib
from datetime import datetime, timedelta
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from sqlalchemy import func, or_
from geopy.geocoders import Nominatim
from geopy.distance import geodesic
import random
import string
import time
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut, GeocoderServiceError
from fastapi import HTTPException
import datetime as _dt
from email.mime.image import MIMEImage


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

URL_BASE = 'https://avialinkfast-4mfz5sr5y-juan-jose-espinosas-projects.vercel.app/'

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

def subir_archivo(file: UploadFile):
    try:
        result = cloudinary.uploader.upload(file.file)
        return result['url']
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al subir el archivo")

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

def generar_contrasena_aleatoria(longitud=10):
    caracteres = string.ascii_letters + string.digits + string.punctuation
    contrasena = ''.join(random.choice(caracteres) for i in range(longitud))
    return contrasena

#Crear un nuevo usuario administrador
def crear_administrador(usuario: _schemas.CrearAdministrador, db: Session = Depends(get_db)):
    contrasena_aleatoria = generar_contrasena_aleatoria()
    contrasena_enviar = contrasena_aleatoria
    contrasena_aleatoria = hash(contrasena_aleatoria)
    hashed_password = contrasena_aleatoria

    nuevo_usuario = _models.Administrador(
        nombreUsuario=usuario.nombreUsuario,
        contrasena=hashed_password,
        nombre=None,
        apellido=None,
        dni=usuario.dni,
        fechaNacimiento=None,
        lugarNacimiento=None,
        genero=None,
        correoElectronico=usuario.correoElectronico,
        direccionFacturacion=None,
        foto=None,
        tipoUsuario='Administrador'               
    )

    maleta_base1 = db.query(_models.Maleta).filter(_models.Maleta.id == 1).first()
    if not maleta_base1:
        maleta_base1 = _models.Maleta(
            id=1,
            peso=10,
            precio=20000,
            tiquete_id=None
        )
        db.add(maleta_base1)
        db.commit()

    maleta_base2 = db.query(_models.Maleta).filter(_models.Maleta.id == 2).first()
    if not maleta_base2:
        maleta_base2 = _models.Maleta(
            id=2,
            peso=23,
            precio=40000,
            tiquete_id=None
        )
        db.add(maleta_base2)
        db.commit()
    
    db.add(nuevo_usuario)
    db.commit()
    db.refresh(nuevo_usuario)

    enviar_correo(usuario.correoElectronico, "Bienvenido administrador", f"\n\nTu cuenta de administrador ha sido creada exitosamente. Este es tu nombre de usuario y contraseña temporal:\n\nNombre de usuario: {nuevo_usuario.nombreUsuario}\nContraseña: {contrasena_enviar}\n\nPor favor, cambia tu contraseña en tu primer inicio de sesión.\n\nSaludos,\nEl equipo de Avialink")
    
    return nuevo_usuario

# Completar registro de un administrador
def completar_registro_administrador(usuario: _schemas.CompletarRegistroAdministrador, usuario_actual: _schemas.UsuarioLogin, db: Session = Depends(get_db)):
    if usuario.nuevaContrasena != usuario.confirmarContrasena:
        raise HTTPException(status_code=400, detail="Las contraseñas no coinciden")
    
    usuario_db = get_usuario_by_id(db, usuario_actual.idUsuario)

    if (usuario_db.nombre == usuario.nombre and
        usuario_db.apellido == usuario.apellido and
        usuario_db.fechaNacimiento == usuario.fechaNacimiento and
        usuario_db.lugarNacimiento == usuario.lugarNacimiento and
        usuario_db.contrasena == hash(usuario.nuevaContrasena) and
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
    usuario_db.contrasena = hash(usuario.nuevaContrasena)

    db.commit()
    db.refresh(usuario_db)
    return {"detail": "Registro completado correctamente"}

# Obtener administradores
def get_administradores(db: Session = Depends(get_db)):
    administradores = db.query(_models.Administrador).all()
    return administradores

# Crear un token JWT
def crear_token(usuario: _models.Cliente):
    Obj_Usuario = _schemas.UsuarioLogin(
        idUsuario=usuario.idUsuario,
        nombreUsuario=usuario.nombreUsuario,
        tipoUsuario=usuario.tipoUsuario  # Añadir este atributo
    )

    token = _jwt.encode(Obj_Usuario.model_dump(), JWT_SECRET)

    return dict(access_token=token, token_type="bearer")


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/token")

# Obtener el usuario actual
def get_usuario_actual(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = _jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        usuario = _schemas.UsuarioLogin(**payload)
        return usuario
        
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

# Eliminar un administrador por parte de un root
def eliminar_administrador(nombreUsuario: str, db: Session = Depends(get_db)):
    usuario = db.query(_models.Administrador).filter(_models.Administrador.nombreUsuario == nombreUsuario).first()
    
    if usuario is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    db.delete(usuario)
    db.commit()
    
    return {"detail": "Administrador eliminado correctamente"}

# Editar perfil de un usuario
def editar_usuario(usuario: _schemas.EditarPerfil, usuario_actual: _schemas.UsuarioLogin, db: Session):
    usuario_db = get_usuario_by_id(db, usuario_actual.idUsuario)

    if usuario_db is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    usuario_igual = db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.nombreUsuario == usuario.nombreUsuario, 
                                                                _models.UsuarioGeneral.idUsuario != usuario_actual.idUsuario).first()
    if usuario_igual:
        if usuario_igual.idUsuario == usuario_actual.idUsuario:
            raise HTTPException(status_code=400, detail="No puedes cambiar tu nombre de usuario por el mismo que ya tienes")
        raise HTTPException(status_code=400, detail="El nombre de usuario ya está en uso")
    
    if (usuario_db.nombre == usuario.nombre and
    usuario_db.apellido == usuario.apellido and
    usuario_db.fechaNacimiento == usuario.fechaNacimiento and
    usuario_db.lugarNacimiento == usuario.lugarNacimiento and
    usuario_db.genero == usuario.genero and
    usuario_db.direccionFacturacion == usuario.direccionFacturacion and
    usuario_db.foto == usuario.foto and usuario_db.nombreUsuario == usuario.nombreUsuario):
        raise HTTPException(status_code=400, detail="No se ha realizado ningún cambio")
    
    usuario_db.nombre = usuario.nombre
    usuario_db.apellido = usuario.apellido
    usuario_db.fechaNacimiento = usuario.fechaNacimiento
    usuario_db.lugarNacimiento = usuario.lugarNacimiento
    usuario_db.genero = usuario.genero
    usuario_db.direccionFacturacion = usuario.direccionFacturacion
    usuario_db.foto = usuario.foto
    usuario_db.nombreUsuario = usuario.nombreUsuario

    db.commit()
    db.refresh(usuario_db)

    return {"detail": "Usuario editado correctamente"}

#Enviar correo
def enviar_correo(destinatario: str, subject: str, cuerpo_mensaje: str):
    smtp_server = 'smtp.gmail.com'
    smtp_port = 587
    sender_email = 'soporte.avialink@gmail.com'
    sender_password = 'ashh vuls mops fxgf'

    # Crear el mensaje
    mensaje = MIMEMultipart()
    mensaje['From'] = sender_email
    mensaje['To'] = destinatario  
    mensaje['Subject'] = subject
    cuerpo = cuerpo_mensaje
    mensaje.attach(MIMEText(cuerpo, 'plain'))

    try:
        # Conectar al servidor SMTP
        servidor = smtplib.SMTP(smtp_server, smtp_port)
        servidor.starttls()  # Iniciar la conexión segura
        servidor.login(sender_email, sender_password)  # Iniciar sesión

        # Enviar el correo
        servidor.send_message(mensaje)
        print('Correo enviado exitosamente!')

    except Exception as e:
        print(f'Error al enviar el correo: {e}')

    finally:
        servidor.quit()  # Cerrar la conexión


#Recuperar contraseña
def recuperar_contrasena(datos: _schemas.RecuperarContrasena, db: Session):
    usuario = db.query(_models.Usuario).filter(_models.Usuario.correoElectronico == datos.correoElectronico).first()
    
    if usuario is None:
        raise HTTPException(status_code=404, detail="Correo electrónico no encontrado")
    if datos.correoElectronico != datos.confirmarCorreoElectronico:
        raise HTTPException(status_code=400, detail="Los correos electrónicos no coinciden")
    
    token = crear_token(usuario)["access_token"]
    reset_url = f"{URL_BASE}/api/recuperar_contrasena/{token}"
    subject = 'Recuperación de contraseña - Avialink'
    cuerpo = f'''Hola {usuario.nombre},

            Hemos recibido una solicitud para restablecer la contraseña de tu cuenta en Avialink. Si no has solicitado este cambio, puedes ignorar este correo.

            Para restablecer tu contraseña, haz clic en el siguiente enlace: 
            ({reset_url})

            Este enlace expirará en 1 hora.

            Si tienes alguna pregunta o necesitas asistencia adicional, no dudes en contactarnos.

            Saludos,
            El equipo de Avialink
        '''

    # Aquí se enviaría un correo con la nueva contraseña
    enviar_correo(datos.correoElectronico, subject, cuerpo)
    return {"url":reset_url, "detail": "Correo enviado correctamente"}

# Guardar nueva contraseña proveniente de recuperación
def guardar_nueva_contrasena(datos: _schemas.NuevaContrasena, db: Session):
    payload = _jwt.decode(datos.token, JWT_SECRET, algorithms=["HS256"])
    idUsuario = payload.get("idUsuario")

    usuario_db = db.query(_models.Usuario).filter(_models.Usuario.idUsuario == idUsuario).first()

    if usuario_db is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    if datos.nuevaContrasena != datos.confirmarContrasena:
        raise HTTPException(status_code=400, detail="Las contraseñas no coinciden")
    
    if usuario_db.verificar_contrasena(datos.nuevaContrasena):
        raise HTTPException(status_code=400, detail="La nueva contraseña no puede ser igual a la actual")
    
    usuario_db.contrasena = hash(datos.nuevaContrasena)
    db.commit()
    db.refresh(usuario_db)

    return {"detail": "Contraseña cambiada correctamente"}

# Cambiar ID del root
def cambiar_id_root(datos: _schemas.CambiarNombreUsuario, usuarioactual: _schemas.UsuarioLogin, db: Session):
    usuario_actual = db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.idUsuario == usuarioactual.idUsuario).first()
    
    if not usuario_actual.verificar_contrasena(datos.contrasenaActual):
        raise HTTPException(status_code=400, detail="La contraseña actual es incorrecta")

    usuario_root = db.query(_models.UsuarioGeneral).filter(_models.UsuarioGeneral.tipoUsuario == "Root").first()

    if usuario_root is None:
        raise HTTPException(status_code=404, detail="Usuario root no encontrado")

    usuario_root.nombreUsuario = datos.nuevoUsuario

    db.commit()
    db.refresh(usuario_root)

    return {"detail": "ID del root cambiado correctamente"}

# Generar un código de vuelo
def generar_codigo_vuelo(db: Session):
    while True:
        # Generar un código con un prefijo y un sufijo aleatorio de 4 caracteres
        sufijo = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        codigo = sufijo

        # Verificar si el código ya existe en la base de datos
        if not db.query(_models.Vuelo).filter_by(id=codigo).first():
            return codigo

# Crear un vuelo
def crear_vuelo(datos: _schemas.CrearVuelo, db: Session):
    #Verificar que los vuelos no sean a la misma hora y si son vuelos con mismo origen y destino tengan una diferencia de 30 minutos
    vuelos_existentes = db.query(_models.Vuelo).filter(
        _models.Vuelo.ciudadOrigen == datos.ciudadOrigen,
        _models.Vuelo.ciudadDestino == datos.ciudadDestino,
        _models.Vuelo.fecha == datos.fecha
    ).all()

    if datos.costoClaseEconomica > datos.costoPrimeraClase:
        raise HTTPException(status_code=400, detail="El costo de clase económica debe ser menor a la primera clase")

    # Conversión de la hora ingresada a objeto datetime para facilitar el manejo de tiempo
    hora_nuevo_vuelo = datetime.combine(datos.fecha, datos.hora)

    # Verificación de conflictos de tiempo con otros vuelos
    for vuelo in vuelos_existentes:
        hora_vuelo_existente = datetime.combine(vuelo.fecha, vuelo.hora)
        diferencia_tiempo = abs((hora_nuevo_vuelo - hora_vuelo_existente).total_seconds() / 60)
        
        if diferencia_tiempo < 30:
            raise HTTPException(
                status_code=400,
                detail="Ya existe un vuelo programado a la misma hora o dentro de los 30 minutos con el mismo origen y destino."
            )

    nuevo_vuelo = _models.Vuelo(
        id = generar_codigo_vuelo(db),
        fecha = datos.fecha,
        hora = datos.hora,
        ciudadOrigen = datos.ciudadOrigen,
        ciudadDestino = datos.ciudadDestino,
        tipoVuelo = datos.tipoVuelo,
        costoClaseEconomica = datos.costoClaseEconomica,
        costoPrimeraClase = datos.costoPrimeraClase,
        estado = "Programado",
        capacidad = None,
        tiempoVuelo = datos.tiempoVuelo,
        asientos = []     
    )


    if datos.tipoVuelo == "Nacional":
        asientos = [
                        # Primera clase (fila 1)
                        _models.Asiento(cliente_id=None, id=f'{nuevo_vuelo.id}-{letra}{numero}', clase='PrimeraClase', estado='Disponible') 
                        for letra in 'ABC' for numero in range(1, 2)
                    ] + [
                        # Primera clase (fila 2 a 5 con letras específicas)
                        _models.Asiento(cliente_id=None, id=f'{nuevo_vuelo.id}-{letra}{numero}', clase='PrimeraClase', estado='Disponible') 
                        for letra in 'ABCDEF' for numero in range(2, 5)
                    ] + [
                        # Primera clase (fila 5 con letras específicas)
                        _models.Asiento(cliente_id=None, id=f'{nuevo_vuelo.id}-{letra}{numero}', clase='PrimeraClase', estado='Disponible') 
                        for letra in 'ABEF' for numero in range(5, 6)
                    ] + [
                        # Clase económica (filas 6 a 25 completas)
                        _models.Asiento(cliente_id=None, id=f'{nuevo_vuelo.id}-{letra}{numero}', clase='ClaseEconomica', estado='Disponible') 
                        for letra in 'ABCDEF' for numero in range(6, 26)
                    ] + [
                        # Clase económica (fila 26 con letras específicas)
                        _models.Asiento(cliente_id=None, id=f'{nuevo_vuelo.id}-{letra}{numero}', clase='ClaseEconomica', estado='Disponible') 
                        for letra in 'ABDEF' for numero in range(26, 27)
                    ]
        
        nuevo_vuelo.asientos = asientos
        nuevo_vuelo.capacidad = 150

    if datos.tipoVuelo == "Internacional":
        asientos = [
                        # Primera clase (filas de 1 a 5 completas)
                        _models.Asiento(cliente_id=None, id=f'{nuevo_vuelo.id}-{letra}{numero}', clase='PrimeraClase', estado='Disponible')
                        for letra in 'ABCDEFGHI' for numero in range(1, 6)
                    ] + [
                        # Primera clase (fila 6 con letras específicas)
                        _models.Asiento(cliente_id=None, id=f'{nuevo_vuelo.id}-{letra}{numero}', clase='PrimeraClase', estado='Disponible')
                        for letra in 'ADEFI' for numero in range(6, 7)
                    ] + [
                        # Clase económica (filas de 7 a 27 completas)
                        _models.Asiento(cliente_id=None, id=f'{nuevo_vuelo.id}-{letra}{numero}', clase='ClaseEconomica', estado='Disponible')
                        for letra in 'ABCDEFGHI' for numero in range(7, 28)
                    ] + [
                        # Clase económica (fila 28 con letras específicas)
                        _models.Asiento(cliente_id=None, id=f'{nuevo_vuelo.id}-{letra}{numero}', clase='ClaseEconomica', estado='Disponible')
                        for letra in 'ABDEFHI' for numero in range(28, 29)
                    ] + [
                        # Clase económica (fila 29 con letras específicas)
                        _models.Asiento(cliente_id=None, id=f'{nuevo_vuelo.id}-{letra}{numero}', clase='ClaseEconomica', estado='Disponible')
                        for letra in 'ABHI' for numero in range(29, 30)
                    ]

        nuevo_vuelo.asientos = asientos
        nuevo_vuelo.capacidad = 250

    
    db.add(nuevo_vuelo)
    db.commit()
    db.refresh(nuevo_vuelo)
    
    return nuevo_vuelo

# Editar un vuelo ''''Numero de ticketes vendidos''
def editar_vuelo(datos: _schemas.EditarVuelo, db: Session):
    vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == datos.id).first()

    if vuelo is None:
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")
    if vuelo.estado != "Programado":
        raise HTTPException(status_code=400, detail="No se puede editar un vuelo que no esté programado")
    if (vuelo.fecha == datos.fecha and 
        vuelo.hora == datos.hora and 
        vuelo.ciudadOrigen == datos.ciudadOrigen and 
        vuelo.ciudadDestino == datos.ciudadDestino and 
        vuelo.costoClaseEconomica == datos.costoClaseEconomica and 
        vuelo.costoPrimeraClase == datos.costoPrimeraClase and vuelo.tiempoVuelo == datos.tiempoVuelo):
        raise HTTPException(status_code=400, detail="No se ha realizado ningún cambio")
    if datos.fecha < vuelo.fecha:
        raise HTTPException(status_code=400, detail="No se puede cambiar la fecha a una anterior a la actual")
    if datos.fecha == vuelo.fecha and datos.hora < vuelo.hora:
        raise HTTPException(status_code=400, detail="No se puede cambiar la hora a una anterior a la actual")
    
    #Verificar si hay algún asiento del vuelo que sea diferente a Disponible
    asientos_ocupados = db.query(_models.Asiento).filter(_models.Asiento.vuelo_id == vuelo.id, _models.Asiento.estado != "Disponible").count()
    if asientos_ocupados > 0:
        vuelo.costoClaseEconomica = datos.costoClaseEconomica
        vuelo.costoPrimeraClase = datos.costoPrimeraClase
        vuelo.tiempoVuelo = datos.tiempoVuelo

        data = {
                "idVuelo": vuelo.id,
                "precioClaseEconomica": datos.costoClaseEconomica,
                "precioPrimeraClase": datos.costoPrimeraClase
                }
        
        crear_promocion(data, db)

        db.commit()
        db.refresh(vuelo)

        return {"vuelo": vuelo, "detail": "Promoción creada correctamente"}
    else:
        vuelo.fecha = datos.fecha
        vuelo.hora = datos.hora
        vuelo.ciudadOrigen = datos.ciudadOrigen
        vuelo.ciudadDestino = datos.ciudadDestino
        vuelo.costoClaseEconomica = datos.costoClaseEconomica
        vuelo.costoPrimeraClase = datos.costoPrimeraClase
        vuelo.tiempoVuelo = datos.tiempoVuelo

        db.commit()
        db.refresh(vuelo)

        return {"vuelo": vuelo,"detail": "Vuelo editado correctamente"}
    
# Observar la lista de vuelos creados
def obtener_vuelos(db: Session):
    vuelos = db.query(_models.Vuelo).filter(_models.Vuelo.estado == "Programado").all()
    if len(vuelos) == 0:
        raise HTTPException(status_code=404, detail="No se encontraron vuelos programados")
    return vuelos

# Buscar un vuelo
def buscar_vuelos(datos=_schemas.BuscarVuelo, db: Session = Depends(get_db)):
    # Si no hay filtros, retornar todos los vuelos programados
    if not datos.ciudadOrigen and not datos.ciudadDestino and not datos.fecha_ida and not datos.fecha_vuelta and not datos.tipo_trayecto and not datos.precio_min and not datos.precio_max and not datos.tipo_precio and not datos.num_pasajeros:
        vuelos = db.query(_models.Vuelo).filter(_models.Vuelo.estado == "Programado").all()
        vuelos_a_mostrar = []
        for vuelo in vuelos:
            if vuelo.ciudadOrigen not in ['Madrid', 'Londres', 'New York', 'Buenos Aires', 'Miami']:
                vuelos_a_mostrar.append(vuelo)
        if not vuelos_a_mostrar:
            raise HTTPException(status_code=404, detail="No se encontraron vuelos")
        return vuelos_a_mostrar

    # Validaciones iniciales
    if datos.ciudadOrigen == datos.ciudadDestino and datos.ciudadOrigen and datos.ciudadDestino:
        raise HTTPException(status_code=400, detail="La ciudad de origen no puede ser igual a la de destino")
    
    # Consulta inicial
    consulta = db.query(_models.Vuelo).filter(
        _models.Vuelo.estado == "Programado"
    )
    
    # Verificaciones de ciudad origen
    if datos.ciudadOrigen:
        consulta = consulta.filter(_models.Vuelo.ciudadOrigen == datos.ciudadOrigen)
    # Verificaciones de ciudad destino
    if datos.ciudadDestino:
        consulta = consulta.filter(_models.Vuelo.ciudadDestino == datos.ciudadDestino)
    
    # Verificaciones de fechas
    if datos.fecha_ida:
        consulta = consulta.filter(_models.Vuelo.fecha == datos.fecha_ida)
        if not consulta.all():
            raise HTTPException(status_code=404, detail="No se encontraron vuelos para la fecha especificada")

        # Verificar si hay fecha de vuelta
        if datos.fecha_vuelta:
            if datos.fecha_ida > datos.fecha_vuelta:
                raise HTTPException(status_code=400, detail="La fecha de ida no puede ser mayor a la de vuelta")
    
    # Verificación de tipo de trayecto
    vuelos_vuelta = []
    if datos.tipo_trayecto == "Ida y vuelta":
        # Validar que la fecha de vuelta esté presente
        if not datos.fecha_vuelta or not datos.fecha_ida:
            raise HTTPException(status_code=400, detail="Debe especificar fecha de ida y fecha de vuelta para el trayecto ida y vuelta")
        if not datos.ciudadDestino:
            raise HTTPException(status_code=400, detail="Debe especificar una ciudad de destino para trayecto ida y vuelta")
        
        # Consulta para vuelos de regreso
        consulta_vuelos_regreso = db.query(_models.Vuelo).filter(
            _models.Vuelo.fecha == datos.fecha_vuelta,
            _models.Vuelo.ciudadOrigen == datos.ciudadDestino,
            _models.Vuelo.ciudadDestino == datos.ciudadOrigen,
            _models.Vuelo.estado == "Programado"
        )

        vuelos_vuelta = consulta_vuelos_regreso.all()
        if not vuelos_vuelta:
            raise HTTPException(status_code=404, detail="No se encontraron vuelos de regreso para la fecha especificada")
        
        # Unir ambas consultas para tener ida y vuelta
        consulta = consulta.union(consulta_vuelos_regreso)
    
    # Verificación de tipo de precio
    if datos.precio_min is not None and datos.precio_max is not None:
        if datos.precio_min < 0 or datos.precio_max < 0:
            raise HTTPException(status_code=400, detail="El rango de precios debe ser mayor a 0")

        # Filtro para vuelos que cumplen con el precio en al menos una de las clases
        consulta = consulta.filter(
                (_models.Vuelo.costoClaseEconomica <= datos.precio_max) & (_models.Vuelo.costoClaseEconomica >= datos.precio_min)
        )

        if not consulta.all():
            raise HTTPException(status_code=404, detail="No se encontraron vuelos con los precios especificados")

    # Filtrado por tipo de precio del asiento    
    if datos.tipo_precio in ["Clase económica", "Primera clase"]:
        clase_asiento = "ClaseEconomica" if datos.tipo_precio == "Clase económica" else "PrimeraClase"
        consulta = consulta.join(_models.Asiento).filter(
            _models.Asiento.clase == clase_asiento,
            _models.Asiento.estado == "Disponible"
        ).group_by(_models.Vuelo.id)

    # Filtrado por número de pasajeros si se especifica
    if datos.num_pasajeros:
        try:
            num_pasajeros = int(datos.num_pasajeros)
            if num_pasajeros < 1:
                raise HTTPException(status_code=400, detail="El número de pasajeros debe ser al menos 1")
        except ValueError:
            raise HTTPException(status_code=400, detail="El número de pasajeros debe ser un número entero")
        
        # Filtrar vuelos con suficientes asientos disponibles
        consulta = consulta.join(_models.Asiento).filter(
                _models.Asiento.estado == "Disponible"
            ).group_by(_models.Vuelo.id).having(
                func.count(_models.Asiento.id) >= num_pasajeros
            )
    else:
        # Definir un alias para la tabla Asiento
        AsientoAlias = aliased(_models.Asiento)

        # Ajuste en el último bloque else para usar el alias y evitar la ambigüedad
        consulta = consulta.join(AsientoAlias).filter(
            AsientoAlias.estado == "Disponible"
        ).group_by(_models.Vuelo.id)
        
    # Obtener los resultados finales
    vuelos = consulta.all()
    if not vuelos:
        raise HTTPException(status_code=404, detail="No se encontraron vuelos")

    return vuelos



# Número de vuelos
def numero_vuelos(db: Session):
    cantidad_vuelos = db.query(_models.Vuelo).count()
    return cantidad_vuelos+1


# Velocidad promedio de un avión comercial (en km/h)
VELOCIDAD_PROMEDIO_AVION = 900
geolocator = Nominatim(user_agent="flight_time_calculator")

# Obtener las coordenadas de una ciudad
def obtener_coordenadas(ciudad, max_intentos=3):
    geolocator = Nominatim(user_agent="avia_link_app")
    
    for intento in range(max_intentos):
        try:
            # Añade un pequeño retraso entre intentos
            time.sleep(intento * 0.5)
            
            location = geolocator.geocode(ciudad, timeout=10)
            
            if location:
                return (location.latitude, location.longitude)
            
        except (GeocoderTimedOut, GeocoderServiceError) as e:
            # Log del error si es necesario
            print(f"Intento {intento + 1} fallido: {e}")
            
            # Si es el último intento, lanza una excepción
            if intento == max_intentos - 1:
                raise HTTPException(
                    status_code=500, 
                    detail=f"No se pudo obtener las coordenadas para {ciudad} después de {max_intentos} intentos"
                )
    
    # Si algo sale mal (aunque debería haber lanzado una excepción antes)
    raise HTTPException(
        status_code=500, 
        detail=f"Error inesperado al obtener coordenadas para {ciudad}"
    )

# Calcular el tiempo de vuelo
def calcular_tiempo_vuelo(origen_coords, destino_coords):
    """
    Calcula el tiempo de vuelo basado en la distancia entre dos coordenadas.
    """
    distancia = geodesic(origen_coords, destino_coords).kilometers
    tiempo_vuelo = distancia / VELOCIDAD_PROMEDIO_AVION  # Tiempo en horas
    return round(tiempo_vuelo, 2)

def obtener_vuelo(idVuelo: str, db: Session = Depends(get_db)):
    vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == idVuelo).first()
    
    if vuelo is None:
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")
    
    # Contar los tiquetes vendidos (reservados y comprados)
    tiquetes_vendidos = db.query(_models.Asiento).filter(
        _models.Asiento.vuelo_id == idVuelo,
        _models.Asiento.estado.in_(["Reservado", "Comprado"])
    ).count()
    
    return {
        "vuelo": vuelo,
        "tiquetesVendidos": tiquetes_vendidos
    }

# Actualizar el estado de los vuelos
def actualizar_estado_vuelos(db: Session):
    vuelos = db.query(_models.Vuelo).all()
    
    for vuelo in vuelos:
        if vuelo.fecha < datetime.now().date():
            vuelo.estado = "Realizado"
        
    db.commit()
    return {"detail": "Estados de los vuelos actualizados correctamente"}

# Completar una reserva
def completar_reserva(datos: _schemas.CompletarReserva, usuario: _schemas.UsuarioLogin, db: Session):
    # Validaciones iniciales
    if datos.cantidadPasajeros < 1 or datos.cantidadPasajeros > 5:
        raise HTTPException(status_code=400, detail="La cantidad de pasajeros debe ser entre 1 y 5")
    
    if datos.cantidadPasajeros != len(datos.pasajeros):
        raise HTTPException(status_code=400, detail="La cantidad de pasajeros no coincide con la cantidad especificada")

    # Obtener el vuelo
    vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == datos.idVuelo).first()
    if not vuelo:
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")

    # Si ya existe una reserva para este vuelo, no permitir crear otra
    reserva_existente = db.query(_models.Tiquetes).filter(_models.Tiquetes.vuelo_id == datos.idVuelo, _models.Tiquetes.usuario_id == usuario.idUsuario, _models.Tiquetes.estado == "Reservado").first()
    if reserva_existente:
        raise HTTPException(status_code=400, detail="Ya existe una reserva completa para este vuelo")

    # Verificar que cada pasajero tenga un número de documento único para este vuelo
    documentos = set()  # Usar un conjunto para almacenar números de documento únicos
    for pasajero_data in datos.pasajeros:
        if pasajero_data.numeroDocumento in documentos:
            raise HTTPException(status_code=400, detail=f"El pasajero con documento {pasajero_data.numeroDocumento} ya está registrado para este vuelo")
        documentos.add(pasajero_data.numeroDocumento)

    # Verificar asientos disponibles
    asientos_disponibles = db.query(_models.Asiento).filter(
        _models.Asiento.vuelo_id == datos.idVuelo,
        _models.Asiento.clase == datos.clase,
        _models.Asiento.estado == "Disponible"
    ).count()

    if asientos_disponibles < datos.cantidadPasajeros:
        raise HTTPException(status_code=400, detail="No hay suficientes asientos disponibles en la clase especificada")

    # Lista para almacenar los nuevos tiquetes
    tiquetes_creados = []
    precio = vuelo.costoClaseEconomica if datos.clase == "ClaseEconomica" else vuelo.costoPrimeraClase

    # Crear un tiquete y pasajero por cada pasajero en los datos
    for pasajero_data in datos.pasajeros:
        # Crear el tiquete primero
        tiquete = _models.Tiquetes(
            clase=datos.clase,
            precio=precio,
            estado="Reservado",
            fecha=vuelo.fecha,
            vuelo_id=datos.idVuelo,
            usuario_id=usuario.idUsuario
        )
        db.add(tiquete)
        db.flush()  # Para obtener el ID del tiquete

        # Crear el pasajero
        pasajero = _models.Pasajero(
            tipoDocumento=pasajero_data.tipoDocumento,
            numeroDocumento=pasajero_data.numeroDocumento,
            nombre=pasajero_data.nombre,
            apellido=pasajero_data.apellido,
            fechaNacimiento=pasajero_data.fechaNacimiento,
            telefono=pasajero_data.telefono,
            correoElectronico=pasajero_data.correoElectronico,
            genero=pasajero_data.genero,
            nombreContacto=pasajero_data.nombreContacto,
            correoContacto=pasajero_data.correoContacto,
            vuelo_id=datos.idVuelo,
            usuario_id=usuario.idUsuario,
            tiquete_id=tiquete.id
        )
        db.add(pasajero)
        db.flush()
        
        # Asignar el pasajero al tiquete
        tiquete.pasajero_id = pasajero.id

        # Asignar asiento
        asientos_disponibles = db.query(_models.Asiento).filter(
            _models.Asiento.clase == datos.clase,
            _models.Asiento.vuelo_id == datos.idVuelo,
            _models.Asiento.estado == "Disponible"
        ).all()

        asiento = random.choice(asientos_disponibles)
        asiento.estado = "Reservado"
        asiento.cliente_id = usuario.idUsuario
        tiquete.asiento_id = asiento.id
        
        # Crear maleta por defecto
        maleta = _models.Maleta(
            peso=10,
            tipo=1,
            precio=0,
            tiquete_id=tiquete.id
        )
        db.add(maleta)

        numero_asiento = asiento.id.split("-")[1]
        tiquete.numeroAsiento = numero_asiento
        
        tiquetes_creados.append(tiquete)

    db.commit()

    # Preparar la información de respuesta
    reservas_info = []
    for tiquete in tiquetes_creados:
        reserva_info = {
            "id_tiquete": tiquete.id,
            "vuelo": {
                "id": vuelo.id,
                "origen": vuelo.ciudadOrigen,
                "destino": vuelo.ciudadDestino,
                "tiempoVuelo": vuelo.tiempoVuelo,
                "fechaVuelo": vuelo.fecha,
                "horaVuelo": vuelo.hora,
                "tipoVuelo": vuelo.tipoVuelo,
                "capacidad": vuelo.capacidad,
                "costoClaseEconomica": vuelo.costoClaseEconomica,
                "costoPrimeraClase": vuelo.costoPrimeraClase,
                "estado": vuelo.estado
            },
            "clase": tiquete.clase
        }
        reservas_info.append(reserva_info)

    return reservas_info, {"numero_pasajeros": datos.cantidadPasajeros}


# Pasar tiquetes de reservado a en carrito
def pasar_a_carrito(datos: _schemas.PasarACarrito,
                    usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual),
                    db: Session = Depends(get_db)):
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.vuelo_id == datos.idVuelo, _models.Tiquetes.usuario_id == usuario_actual.idUsuario, _models.Tiquetes.clase == datos.clase, _models.Tiquetes.estado == "Reservado").all()
    if not tiquetes:
        raise HTTPException(status_code=404, detail="Tiquetes no encontrados")
    
    for tiquete in tiquetes:
        tiquete.estado = "EnCarrito"
    db.commit()

    return {"detail": "Tiquete movido al carrito correctamente"}
    

# Agregar tiquetes al carrito
def agregar_a_carrito(datos: _schemas.AgregarACarrito, usuario: _schemas.UsuarioLogin, db: Session):
    if datos.num_pasajeros < 1 or datos.num_pasajeros > 5:
        raise HTTPException(status_code=400, detail="El número de pasajeros debe ser entre 1 y 5")
    
    # Verificar que no se agreguen más de 5 tiquetes del mismo vuelo al carrito
    tiquetes_carrito = db.query(_models.Tiquetes).filter(
        _models.Tiquetes.vuelo_id == datos.vuelo_id,
        _models.Tiquetes.usuario_id == usuario.idUsuario,
        _models.Tiquetes.estado == "EnCarrito"
    ).count()

    if tiquetes_carrito + datos.num_pasajeros > 5:
        raise HTTPException(status_code=400, detail="No puedes agregar más de 5 tiquetes del mismo vuelo al carrito")

    if datos.clase not in ["ClaseEconomica", "PrimeraClase"]:
        raise HTTPException(status_code=400, detail="La clase debe ser 'ClaseEconomica' o 'PrimeraClase'")

    vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == datos.vuelo_id).first()

    if vuelo is None:
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")
    
    precio_unitario = 0
    if datos.clase == "ClaseEconomica":
        precio_unitario = vuelo.costoClaseEconomica
    else:
        precio_unitario = vuelo.costoPrimeraClase

    # Crear ese número de tiquetes en el carrito y vacios
    for _ in range(datos.num_pasajeros):
        tiquete = _models.Tiquetes(
            numeroAsiento=None,
            clase = datos.clase,
            precio = precio_unitario,
            fecha = datetime.now(),
            estado="EnCarrito",
            vuelo_id=datos.vuelo_id,
            asiento_id = None,
            usuario_id=usuario.idUsuario,
            pasajero_id=None
        )
        
        db.add(tiquete)
    db.commit()
    return {"detail": "Vuelo agregado al carrito correctamente"}

# Eliminar tiquetes del carrito
def eliminar_del_carrito(vuelo_id: str, clase: str, usuario: _schemas.UsuarioLogin, db: Session):
    vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == vuelo_id).first()

    if vuelo is None:
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")
    
    tiquetes = db.query(_models.Tiquetes).filter(
        _models.Tiquetes.vuelo_id == vuelo_id,
        _models.Tiquetes.usuario_id == usuario.idUsuario,
        _models.Tiquetes.clase == clase,
        _models.Tiquetes.estado == "EnCarrito"
    ).all()

    if not tiquetes:
        raise HTTPException(status_code=404, detail="No se encontraron tiquetes en el carrito para este vuelo")

    for tiquete in tiquetes:
        maletas = db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).all()
        for maleta in maletas:
            db.delete(maleta)
        pasajero = db.query(_models.Pasajero).filter(_models.Pasajero.tiquete_id == tiquete.id).first()
        if pasajero:
            db.delete(pasajero)
        asiento = db.query(_models.Asiento).filter(_models.Asiento.id == tiquete.asiento_id).first()
        if asiento:
            asiento.estado = "Disponible"
            asiento.cliente_id = None
        db.delete(tiquete)
    
    db.commit()
    return {"detail": "Tiquetes eliminados del carrito correctamente"}

# Cancelar un vuelo
def cancelar_vuelo(idVuelo: str, motivo: str, db: Session = Depends(get_db)):
    vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == idVuelo).first()
    if vuelo is None:
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")
    if vuelo.estado != "Programado":
        raise HTTPException(status_code=400, detail="No se puede cancelar un vuelo que no esté programado")
    
    asientos_ocupados = db.query(_models.Asiento).filter(_models.Asiento.vuelo_id == vuelo.id, _models.Asiento.estado != "Disponible").all()

    if asientos_ocupados:
        for asiento in asientos_ocupados:
            usuario_id = asiento.cliente_id
            if usuario_id:
                usuario = db.query(_models.Cliente).filter(_models.Cliente.idUsuario == usuario_id).first()
                if usuario:
                    token = crear_token(usuario)["access_token"]
                    reset_url = f"{URL_BASE}/api/cancelacion_vuelo/{token}"
                    destinatario = usuario.correoElectronico
                    subject = f'Importante: Cancelación de su vuelo {vuelo.id}'
                    cuerpo = f'''
Estimado/a {usuario.nombre}:

Lamentamos informarle que su vuelo {vuelo.id} con origen en {vuelo.ciudadOrigen} y destino a {vuelo.ciudadDestino}, programado para el día {vuelo.fecha}, ha sido cancelado debido a {motivo}.

Sabemos lo inconveniente que esto puede resultar, y estamos trabajando para ofrecerle las siguientes opciones:

Reprogramación del vuelo: Puede cambiar su reserva a otro vuelo disponible sin costo adicional.
Reembolso completo: Si prefiere cancelar su reserva, le ofreceremos un reembolso completo de su boleto.
Para gestionar cualquiera de estas opciones, por favor, diríjase a este sitio: {reset_url}.

Agradecemos su comprensión y lamentamos cualquier inconveniente que esta situación pueda causar. Estamos a su disposición para ayudarle y asegurar que reciba la mejor solución posible.

Atentamente,
Avialink
                    '''
                    enviar_correo(destinatario, subject, cuerpo)

    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.vuelo_id == vuelo.id).all()
    for tiquete in tiquetes:
        tiquete.estado = "Cancelado"

    promos = db.query(_models.Promocion).filter(_models.Promociones.id_vuelo == vuelo.id).all()
    for promo in promos:
        db.delete(promo)
        
    #Cambiar estado de vuelo a cancelado
    vuelo.estado = "Cancelado"
    db.commit()

    return {"detail": "Vuelo cancelado correctamente"}

#Suscribirse al canal de noticias
def suscribirse_canal_noticias(usuario: _schemas.UsuarioLogin, db: Session):
    usuario_db = get_usuario_by_nombre_usuario(db, usuario.nombreUsuario)
    registrado = db.query(_models.CorreosSuscritos).filter(_models.CorreosSuscritos.correo == usuario_db.correoElectronico).first()
    if registrado:
        return {"detail":"Ya está suscrito al canal de noticias"}
    else:
        correo_suscrito = _models.CorreosSuscritos(
            correo=usuario_db.correoElectronico
        )
        db.add(correo_suscrito)
        db.commit()
        db.refresh(correo_suscrito)
        return {"detail": "Genial, ahora recibirá todas las noticias"}

# Verificar suscripción al canal de noticias
def verificar_suscripcion(usuario: _schemas.UsuarioLogin, db: Session):
    usuario_db = get_usuario_by_nombre_usuario(db, usuario.nombreUsuario)
    registrado = db.query(_models.CorreosSuscritos).filter(_models.CorreosSuscritos.correo == usuario_db.correoElectronico).first()
    if registrado:
        return {"detail":"Estás suscrito al canal de noticias"}
    else:
        return {"detail":"No estás suscrito al canal de noticias"}

# Agregar tarjeta
def agregar_tarjeta(datos: _schemas.AgregarTarjeta, usuario_actual: _schemas.UsuarioLogin, db: Session):
    # Validaciones previas
    if datos.tipoTarjeta not in ["Credito", "Debito"]:
        raise HTTPException(status_code=400, detail="El tipo de tarjeta debe ser 'Credito' o 'Debito'")
    if datos.fechaVencimiento < datetime.now().date():
        raise HTTPException(status_code=400, detail="La fecha de vencimiento no puede ser anterior a la actual")
    if datos.codigoSeguridad < 100 or datos.codigoSeguridad > 999:
        raise HTTPException(status_code=400, detail="El código de seguridad debe ser un número de 3 dígitos")

    # Verificar existencia de tarjeta duplicada para el usuario actual
    tarjeta_existente = db.query(_models.Tarjeta).filter(
        _models.Tarjeta.numeroTarjeta == datos.numeroTarjeta,
        _models.Tarjeta.usuario_id == usuario_actual.idUsuario
    ).first()

    if tarjeta_existente:
        raise HTTPException(status_code=400, detail=f"Ya tienes una tarjeta de {tarjeta_existente.tipoTarjeta.lower()} con ese número")

    # Crear tarjeta de acuerdo al tipo especificado
    if datos.tipoTarjeta == "Credito":
        tarjeta = _models.Credito(
            nombreTitular=datos.nombreTitular,
            numeroTarjeta=datos.numeroTarjeta,
            fechaVencimiento=datos.fechaVencimiento,
            codigoSeguridad=datos.codigoSeguridad,
            direccionTitular=datos.direccionTitular,
            tipoTarjeta=datos.tipoTarjeta,
            usuario_id = usuario_actual.idUsuario,
            cupo=100000000,
            cuotas=12
        )
    else:
        tarjeta = _models.Debito(
            nombreTitular=datos.nombreTitular,
            numeroTarjeta=datos.numeroTarjeta,
            fechaVencimiento=datos.fechaVencimiento,
            codigoSeguridad=datos.codigoSeguridad,
            direccionTitular=datos.direccionTitular,
            tipoTarjeta=datos.tipoTarjeta,
            usuario_id = usuario_actual.idUsuario,
            saldo=100000000
        )

    # Agregar y confirmar en la base de datos
    db.add(tarjeta)
    db.commit()
    db.refresh(tarjeta)
    return tarjeta

# Eliminar tarjetas de un usuario
def eliminar_tarjeta(numero_tarjeta: str, usuario_actual: _schemas.UsuarioLogin, db: Session):
    usuario_db = get_usuario_by_nombre_usuario(db, usuario_actual.nombreUsuario)
    
    if usuario_db.tipoUsuario != "Cliente":
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
    
    tarjeta = db.query(_models.Tarjeta).filter(_models.Tarjeta.numeroTarjeta == numero_tarjeta, _models.Tarjeta.usuario_id == usuario_db.idUsuario).first()
    
    if not tarjeta:
        raise HTTPException(status_code=404, detail="Tarjeta no encontrada")
    
    # Verificar que la tarjeta pertenece al usuario actual
    if tarjeta.usuario_id != usuario_db.idUsuario:
        raise HTTPException(status_code=403, detail="No tienes permisos para eliminar esta tarjeta")
    
    db.delete(tarjeta)
    db.commit()
    return {"detail": "Tarjeta eliminada correctamente"}

# Editar tarjetas de un usuario
def editar_tarjeta(tarjeta_data: _schemas.TarjetaUpdate, usuario_actual: _schemas.UsuarioLogin, db: Session):
    usuario_db = get_usuario_by_nombre_usuario(db, usuario_actual.nombreUsuario)
    
    if usuario_db.tipoUsuario != "Cliente":
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
    if tarjeta_data.tipoTarjeta not in ["Credito", "Debito"]:
        raise HTTPException(status_code=400, detail="El tipo de tarjeta debe ser 'Credito' o 'Debito'")
    if tarjeta_data.fechaVencimiento < datetime.now().date():
        raise HTTPException(status_code=400, detail="La fecha de vencimiento no puede ser anterior a la actual")
    if tarjeta_data.codigoSeguridad < 100 or tarjeta_data.codigoSeguridad > 999:
        raise HTTPException(status_code=400, detail="El código de seguridad debe ser un número de 3 dígitos")
    
    tarjeta = db.query(_models.Tarjeta).filter(_models.Tarjeta.usuario_id == usuario_db.idUsuario, _models.Tarjeta.id == tarjeta_data.id).first()
    
    if not tarjeta:
        raise HTTPException(status_code=404, detail="Tarjeta no encontrada")
    
    if tarjeta.tipoTarjeta != tarjeta_data.tipoTarjeta:
        raise HTTPException(status_code=400, detail="No puedes cambiar el tipo de tarjeta")
    
    # Verificar que la tarjeta pertenece al usuario actual
    if tarjeta.usuario_id != usuario_db.idUsuario:
        raise HTTPException(status_code=403, detail="No tienes permisos para editar esta tarjeta")
    
    # Verificar si ya existe otra tarjeta con el nuevo número para el mismo usuario.
    tarjeta_existente = db.query(_models.Tarjeta).filter(
        _models.Tarjeta.numeroTarjeta == tarjeta_data.numeroTarjeta,
        _models.Tarjeta.usuario_id == usuario_db.idUsuario,
        _models.Tarjeta.id != tarjeta.id
    ).first()

    if tarjeta_existente:
        raise HTTPException(status_code=400, detail=f"Ya tienes una tarjeta de {tarjeta_existente.tipoTarjeta.lower()} con ese número")

    # Actualizar los campos de la tarjeta
    tarjeta.nombreTitular = tarjeta_data.nombreTitular
    tarjeta.numeroTarjeta = tarjeta_data.numeroTarjeta
    tarjeta.fechaVencimiento = tarjeta_data.fechaVencimiento
    tarjeta.codigoSeguridad = tarjeta_data.codigoSeguridad
    tarjeta.direccionTitular = tarjeta_data.direccionTitular
        
    db.commit()
    db.refresh(tarjeta)
    return tarjeta

# Ver saldo de las tarjetas
def obtener_saldo_tarjetas(usuario_actual: _schemas.UsuarioLogin, db: Session):
    usuario_db = get_usuario_by_nombre_usuario(db, usuario_actual.nombreUsuario)
    
    if usuario_db.tipoUsuario != "Cliente":
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
    
    tarjetas = db.query(_models.Debito).filter(_models.Debito.usuario_id == usuario_db.idUsuario).all()
    
    if not tarjetas:
        raise HTTPException(status_code=404, detail="No se encontraron tarjetas para este usuario, por lo tanto no hay saldo")
    
    saldos = [{"id": tarjeta.id, "saldo": tarjeta.saldo} for tarjeta in tarjetas]
    
    return {"tarjetas": saldos}

# Obtener tarjetas de un usuario
def obtener_tarjetas(usuario_actual: _schemas.UsuarioLogin, db: Session):
    usuario_db = get_usuario_by_nombre_usuario(db, usuario_actual.nombreUsuario)
    
    if usuario_db.tipoUsuario != "Cliente":
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
    
    tarjetas = db.query(_models.Tarjeta).filter(_models.Tarjeta.usuario_id == usuario_db.idUsuario).all()

    if not tarjetas:
        raise HTTPException(status_code=404, detail="No se encontraron tarjetas para este usuario")
    
    tarjetas_data = []

    for tarjeta in tarjetas:
        if tarjeta.tipoTarjeta == "Credito":
            tarjeta_data = db.query(_models.Credito).filter(_models.Credito.id == tarjeta.id).first()
            tarjetas_data.append(tarjeta_data)
        elif tarjeta.tipoTarjeta == "Debito":
            tarjeta_data = db.query(_models.Debito).filter(_models.Debito.id == tarjeta.id).first()
            tarjetas_data.append(tarjeta_data)
        else:
            tarjeta_data = None     
    
    if not tarjetas_data:
        raise HTTPException(status_code=404, detail="No se encontraron tarjetas para este usuario")

    return tarjetas_data

# Verificar si se vendieron la mitad de asientos para todos los vuelos
def verificar_mitad_asientos_vendidos(db: Session):
    vuelos = db.query(_models.Vuelo).filter(_models.Vuelo.estado == "Programado").all()
    
    for vuelo in vuelos:
        asientos_vendidos = db.query(_models.Asiento).filter(
            _models.Asiento.vuelo_id == vuelo.id,
            _models.Asiento.estado == "Comprado"
        ).count()
        
        # Calcula el momento exacto una hora antes de la hora del vuelo
        hora_vuelo = datetime.combine(vuelo.fecha, vuelo.hora)  # fecha y hora del vuelo
        una_hora_antes = hora_vuelo - timedelta(hours=1)
        ahora = datetime.now()

        #Verificar si se vendieron la mitad de los asientos faltando una hora para el vuelo
        if ahora >= una_hora_antes and ahora < hora_vuelo and asientos_vendidos < vuelo.capacidad // 2:
            cancelar_vuelo(vuelo.id, "No se vendieron suficientes asientos", db)
    
    db.commit()
    return {"detail": "Estados de los vuelos actualizados correctamente"}

# Obtener la tarjeta por número de tarjeta
def obtener_tarjeta(id: int, usuario_actual: _schemas.UsuarioLogin, db: Session):
    usuario_db = get_usuario_by_nombre_usuario(db, usuario_actual.nombreUsuario)
    
    if usuario_db.tipoUsuario != "Cliente":
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
    
    tarjeta = db.query(_models.Tarjeta).filter(_models.Tarjeta.id == id, _models.Tarjeta.usuario_id == usuario_db.idUsuario).first()
    
    if not tarjeta:
        raise HTTPException(status_code=404, detail="Tarjeta no encontrada")
    
    if tarjeta.tipoTarjeta == "Credito":
        tarjeta_data = db.query(_models.Credito).filter(_models.Credito.id == tarjeta.id).first()
    else:
        tarjeta_data = db.query(_models.Debito).filter(_models.Debito.id == tarjeta.id).first()
    
    return tarjeta_data

# Ver carrito de compras
def ver_carrito(usuario: _schemas.UsuarioLogin, db: Session):
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario.idUsuario, _models.Tiquetes.estado == "EnCarrito").all()
    return tiquetes

# Editar una reserva
def editar_reserva(datos: _schemas.EditarReserva, usuario: _schemas.UsuarioLogin, db: Session):
    # Obtener tiquetes para el usuario y vuelo especificados
    tiquetes = db.query(_models.Tiquetes).filter(
        _models.Tiquetes.vuelo_id == datos.idVuelo, 
        _models.Tiquetes.clase == datos.clase, 
        _models.Tiquetes.usuario_id == usuario.idUsuario, 
        _models.Tiquetes.estado == "Reservado"
    ).all()
    
    if not tiquetes:
        raise HTTPException(status_code=404, detail="Tiquetes no encontrados")

    if len(tiquetes) != len(datos.pasajeros):
        raise HTTPException(status_code=400, detail="Número de pasajeros no coincide con número de tiquetes")

    for tiquete, datos_pasajero in zip(tiquetes, datos.pasajeros): 
        pasajero = db.query(_models.Pasajero).filter(_models.Pasajero.tiquete_id == tiquete.id).first()
        
        if not pasajero:
            raise HTTPException(status_code=404, detail=f"Pasajero no encontrado para tiquete {tiquete.id}")

        # Actualizar los campos del pasajero
        update_fields = {
            'tipoDocumento': datos_pasajero.tipoDocumento,
            'numeroDocumento': datos_pasajero.numeroDocumento,
            'nombre': datos_pasajero.nombre,
            'apellido': datos_pasajero.apellido,
            'fechaNacimiento': datos_pasajero.fechaNacimiento,
            'telefono': datos_pasajero.telefono,
            'correoElectronico': datos_pasajero.correoElectronico,
            'genero': datos_pasajero.genero,
            'nombreContacto': datos_pasajero.nombreContacto,
            'correoContacto': datos_pasajero.correoContacto
        }

        for field, value in update_fields.items():
            if value is not None:
                setattr(pasajero, field, value) 

    try:
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error actualizando alguno de los pasajeros: {str(e)}")

    return {"detail": "Reserva y pasajeros actualizados correctamente"}

# Eliminar una reserva
def eliminar_reserva(id_vuelo: str,
                     clase: str, 
                     usuario: _schemas.UsuarioLogin, db: Session):
    # Obtener la reserva
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.vuelo_id == id_vuelo, _models.Tiquetes.clase == clase, _models.Tiquetes.usuario_id == usuario.idUsuario).all()
    
    if tiquetes is None:
        raise HTTPException(status_code=404, detail="Reservas no encontradas")

    # Eliminar los pasajeros asociados a la reserva
    for tiquete in tiquetes:
        pasajero = db.query(_models.Pasajero).filter(_models.Pasajero.tiquete_id == tiquete.id).first()
        db.delete(pasajero)
        # Eliminar la reserva
        db.delete(tiquete)
    db.commit()
    
    return {"detail": "Reserva y pasajeros eliminados correctamente"}

# Ver mis reservas
def mis_reservas(usuario: _schemas.UsuarioLogin, db: Session):
    reservas = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario.idUsuario, _models.Tiquetes.estado == "Reservado").all()
    reservas_info = []
    vuelos_procesados = set()  # Conjunto para almacenar los IDs de los vuelos procesados

    for reserva in reservas:
        vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == reserva.vuelo_id).first()
        
        # Verificar si el vuelo ya ha sido procesado
        if vuelo.id not in vuelos_procesados:
            vuelos_procesados.add(vuelo.id)  # Agregar el vuelo al conjunto de vuelos procesados
            
            # Obtener los pasajeros para este vuelo
            pasajeros = (
                db.query(_models.Pasajero)
                .join(
                    _models.Tiquetes,
                    _models.Pasajero.tiquete_id == _models.Tiquetes.id  # Especifica la condición de unión
                )
                .filter(
                    _models.Pasajero.vuelo_id == vuelo.id,
                    _models.Pasajero.usuario_id == usuario.idUsuario,
                    _models.Tiquetes.estado == "Reservado"  # Filtrar por estado "Reservado"
                )
                .all()
            )
            
            reservas_info.append({
                "id_reserva": reserva.id,
                "fecha_creacion": reserva.fecha_creacion,
                "vuelo": {
                    "id": vuelo.id,
                    "origen": vuelo.ciudadOrigen,
                    "destino": vuelo.ciudadDestino,
                    "tiempoVuelo": vuelo.tiempoVuelo,
                    "fechaVuelo": vuelo.fecha,
                    "horaVuelo": vuelo.hora,
                    "tipoVuelo": vuelo.tipoVuelo,
                    "capacidad": vuelo.capacidad,
                    "costoClaseEconomica": vuelo.costoClaseEconomica,
                    "costoPrimeraClase": vuelo.costoPrimeraClase,
                    "estado": vuelo.estado
                },
                "num_pasajeros": len(pasajeros),  # Contar el número de pasajeros
                "clase": reserva.clase,
                "pasajeros": [  # Agregar la lista de pasajeros aquí
                    {
                        "id_pasajero": pasajero.id,
                        "nombre": pasajero.nombre, 
                        "apellido": pasajero.apellido,
                        "fechaNacimiento": pasajero.fechaNacimiento,
                        "telefono": pasajero.telefono,
                        "correoElectronico": pasajero.correoElectronico,
                        "genero": pasajero.genero,
                        "nombreContacto": pasajero.nombreContacto,
                        "correoContacto": pasajero.correoContacto,
                        "tipoDocumento": pasajero.tipoDocumento,
                        "numeroDocumento": pasajero.numeroDocumento,
                        "vuelo_id": pasajero.vuelo_id,
                        "usuario_id": pasajero.usuario_id,
                        "tiquete_id": pasajero.tiquete_id
                        # Agrega otros campos necesarios del pasajero aquí
                    } for pasajero in pasajeros
                ]
            })

    return reservas_info

# Agregar maletas 
def agregar_maleta(
    datos: _schemas.AgregarMaleta, 
    db: Session = Depends(get_db)
):
    # Buscar tiquete en carrito o en reserva
    tiquete = db.query(_models.Tiquetes)\
        .filter(
            _models.Tiquetes.id == datos.id_tiquete,
            _models.Tiquetes.estado.in_(["EnCarrito", "Reservado"])
        ).first()
    
    if not tiquete:
        raise HTTPException(status_code=404, detail="No se encontró un tiquete en carrito o en reserva")
    
    # Inicializar el precio del tiquete si es None
    if tiquete.precio is None:
        tiquete.precio = 0
    
    # Contar maletas existentes por tipo
    maletas_existentes = db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).all()
    
    # Contar maletas existentes por tipo
    conteo_maletas = {
        1: len([m for m in maletas_existentes if m.tipo == 1]),
        2: len([m for m in maletas_existentes if m.tipo == 2])
    }
    
    # Verificar límites para tipo 1
    if datos.cantidad1 >= 0: 
        if conteo_maletas[1] + datos.cantidad1 > 2:
            raise HTTPException(
                status_code=400, 
                detail="Excede el límite de 2 maletas de tipo 1"
            )

    # Verificar límites para tipo 2
    if datos.cantidad2 >= 0:
        if conteo_maletas[2] + datos.cantidad2 > 2:
            raise HTTPException(
                status_code=400, 
                detail="Excede el límite de 2 maletas de tipo 2"
            )

    # Crear maletas de tipo 1
    maletas_tipo1 = []
    total1 = 0
    for _ in range(datos.cantidad1-1):
        precio_clase = 20000
        total1 += precio_clase
        nueva_maleta = _models.Maleta(
            peso=10, # De mano
            tipo=1,
            precio=precio_clase,
            tiquete_id=tiquete.id
        )
        maletas_tipo1.append(nueva_maleta)
    
    tiquete.precio += total1

    # Crear maletas de tipo 2
    maletas_tipo2 = []
    total2 = 0
    for _ in range(datos.cantidad2):
        precio_clase = 40000
        total2 += precio_clase
        nueva_maleta = _models.Maleta(
            peso=23, # De bodega estándar
            tipo=2,
            precio=precio_clase,
            tiquete_id=tiquete.id
        )
        maletas_tipo2.append(nueva_maleta)
    
    tiquete.precio += total2

    # Preparar todas las maletas para agregar
    maletas_to_add = maletas_tipo1 + maletas_tipo2
    
    # Agregar todas las maletas
    if maletas_to_add:
        db.add_all(maletas_to_add)
        db.commit()
        
        # Refrescar para obtener los IDs
        for maleta in maletas_to_add:
            db.refresh(maleta)
    
    return {
        "maletas_tipo1": maletas_tipo1,
        "maletas_tipo2": maletas_tipo2
    }


# Editar maletas
def editar_maleta(
    datos: _schemas.EditarMaleta, 
    db: Session = Depends(get_db)
):
    # Buscar tiquete en carrito o en reserva
    tiquete = db.query(_models.Tiquetes)\
        .filter(
            _models.Tiquetes.id == datos.id_tiquete,
            _models.Tiquetes.estado.in_(["EnCarrito", "Reservado"])
        ).first()
    
    if not tiquete:
        raise HTTPException(status_code=404, detail="No se encontró un tiquete en carrito o en reserva")
    
    # Buscar maletas existentes para este tiquete
    maletas_existentes = db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).all()
    
    # Contar maletas existentes por tipo
    conteo_maletas = {
        1: len([m for m in maletas_existentes if m.tipo == 1]),
        2: len([m for m in maletas_existentes if m.tipo == 2])
    }
    
    # Verificar límites para tipo 1
    if datos.cantidad1 >= 0:
        if conteo_maletas[1] + datos.cantidad1 > 2:
            raise HTTPException(
                status_code=400, 
                detail="Excede el límite de 2 maletas de tipo 1"
            )

    # Verificar límites para tipo 2
    if datos.cantidad2 >= 0:
        if conteo_maletas[2] + datos.cantidad2 > 2:
            raise HTTPException(
                status_code=400, 
                detail="Excede el límite de 2 maletas de tipo 2 "
            )

    # Eliminar maletas existentes del tiquete
    db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).delete()
    
    # Crear maletas de tipo 1
    maletas_tipo1 = []
    total1 = 0
    for _ in range(datos.cantidad1):
        precio_clase = 20000
        total1 += precio_clase
        nueva_maleta = _models.Maleta(
            peso=10,
            tipo=1,
            precio=precio_clase,
            tiquete_id=tiquete.id
        )
        maletas_tipo1.append(nueva_maleta)

    tiquete.precio += total1

    # Crear maletas de tipo 2
    maletas_tipo2 = []
    total2 = 0
    for _ in range(datos.cantidad2):
        if tiquete.clase == "PrimeraClase":
            precio_clase = 80000
            total2 += precio_clase
            nueva_maleta = _models.Maleta(
                peso=32,
                tipo=2,
                precio=precio_clase,
                tiquete_id=tiquete.id
            )
        else:
            precio_clase = 40000
            total2 += precio_clase
            nueva_maleta = _models.Maleta(
                peso=23,
                tipo=2,
                precio=precio_clase,
                tiquete_id=tiquete.id
            )
        maletas_tipo2.append(nueva_maleta)

    tiquete.precio += total2

    # Preparar todas las maletas para agregar
    maletas_to_add = maletas_tipo1 + maletas_tipo2
    
    # Agregar todas las maletas
    if maletas_to_add:
        db.add_all(maletas_to_add)
        db.commit()
        
        # Refrescar para obtener los IDs
        for maleta in maletas_to_add:
            db.refresh(maleta)
    
    return {
        "maletas_tipo1": maletas_tipo1,
        "maletas_tipo2": maletas_tipo2
    }
    
def eliminar_maleta(id_tiquete: int, db: Session = Depends(get_db)):
    # Buscar tiquete en carrito o en reserva
    tiquete = db.query(_models.Tiquetes)\
        .filter(
            _models.Tiquetes.id == id_tiquete,
            _models.Tiquetes.estado.in_(["EnCarrito", "Reservado"])
        ).first()
    
    if not tiquete:
        raise HTTPException(status_code=404, detail="No se encontró un tiquete en carrito o en reserva")
    
    # Buscar maletas existentes para este tiquete
    maletas_existentes = db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).all()
    
    # Si no hay maletas, no hay nada que eliminar
    if not maletas_existentes:
        raise HTTPException(status_code=400, detail="No hay maletas para eliminar")

    # Calcular el precio total de las maletas a eliminar
    total_eliminado = sum(maleta.precio for maleta in maletas_existentes)

    # Actualizar precio del tiquete
    tiquete.precio -= total_eliminado

    # Eliminar todas las maletas del tiquete
    db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).delete()
    
    db.commit()
    
    return {
        "maletas_eliminadas": len(maletas_existentes),
        "precio_eliminado": total_eliminado
    }

# Obtener lista de maletas para un tiquete
def maletas(id_tiquete: int, db: Session = Depends(get_db)):
    maletas = db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == id_tiquete).all()
    return maletas

# Obtener los tiquetes asociados a un usuario
def obtener_tiquetes(usuario: _schemas.UsuarioLogin, db: Session = Depends(get_db)):
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario.idUsuario).all()
    return tiquetes

# Obtener los tiquetes asociados a un usuario para un vuelo
def obtener_tiquetes_vuelo(id_vuelo: str, usuario: _schemas.UsuarioLogin, db: Session = Depends(get_db)):
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario.idUsuario, _models.Tiquetes.vuelo_id == id_vuelo).all()
    return tiquetes

# Comprar tiquetes
def comprar_todo_carrito(id_tarjeta: int, usuario: _schemas.UsuarioLogin, db: Session):
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario.idUsuario, _models.Tiquetes.estado == "EnCarrito").all()
    if not tiquetes:
        raise HTTPException(status_code=404, detail="No hay tiquetes en el carrito")

    #Restar saldo de la tarjeta
    tarjeta = db.query(_models.Tarjeta).filter(_models.Tarjeta.id == id_tarjeta).first()
    if not tarjeta:
        raise HTTPException(status_code=404, detail="Tarjeta no encontrada")
    
    if tarjeta.usuario_id != usuario.idUsuario:
        raise HTTPException(status_code=403, detail="No tienes permisos para realizar esta acción")
    
    if tarjeta.tipoTarjeta == "Credito":
        tarjeta = db.query(_models.Credito).filter(_models.Credito.id == id_tarjeta).first()
        if tarjeta.cupo < sum(tiquete.precio for tiquete in tiquetes):
            raise HTTPException(status_code=400, detail="No tienes suficiente cupo en la tarjeta")
        tarjeta.cupo -= sum(tiquete.precio for tiquete in tiquetes)
    else:
        tarjeta = db.query(_models.Debito).filter(_models.Debito.id == id_tarjeta).first()
        if tarjeta.saldo < sum(tiquete.precio for tiquete in tiquetes):
            raise HTTPException(status_code=400, detail="No tienes suficiente saldo en la tarjeta")
        tarjeta.saldo -= sum(tiquete.precio for tiquete in tiquetes)

    for tiquete in tiquetes:
        tiquete.estado = "Comprado"

        compra = _models.Compra(
            tiquete_id=tiquete.id,
            tarjeta_id=id_tarjeta
        )
        db.add(compra)

        asiento = db.query(_models.Asiento).filter(_models.Asiento.id == tiquete.asiento_id).first()
        if asiento:
            asiento.estado = "Comprado"

    generacion_tiquetes(usuario, tiquetes, db)
    
    db.commit()
    return {"detail": "Tiquetes comprados correctamente"}

# Generar tiquetes
def generacion_tiquetes(usuario, tiquetes, db):
    generador = GeneradorTiquete()

    imagenes_cliente = []
    for tiquete in tiquetes:
        pasajero = db.query(_models.Pasajero).filter(_models.Pasajero.tiquete_id == tiquete.id).first()
        if not pasajero:
            raise HTTPException(status_code=404, detail="No se encontró un pasajero asociado al tiquete")

        vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == tiquete.vuelo_id).first()
        if not vuelo:
            raise HTTPException(status_code=404, detail="No se encontró un vuelo asociado al tiquete")

        # Datos para el tiquete
        datos_tiquete = {
            'nombre_pasajero': f"{pasajero.nombre} {pasajero.apellido}",
            'numero_vuelo': pasajero.vuelo_id,
            'origen': vuelo.ciudadOrigen,  # Corregido: usar ciudadOrigen del vuelo
            'destino': vuelo.ciudadDestino,
            'fecha': vuelo.fecha,
            'hora': vuelo.hora,
            'asiento': tiquete.numeroAsiento,
            'clase': tiquete.clase,
            'puerta': '12',
            'hora_embarque': '2 horas antes del vuelo',
            'numero_tiquete': tiquete.id
        }

        # Crear imagen del tiquete
        imagen_tiquete = generador.crear_tiquete(datos_tiquete)

        # Guardar la imagen en el sistema de archivos
        nombre_imagen = os.path.join("Tiquetes_images", f"tiquete_{tiquete.id}.png")
        imagen_tiquete.save(nombre_imagen)  # Suponiendo que imagen_tiquete es un objeto PIL.Image

        # Agregar solo el nombre del archivo a la lista de imágenes
        imagenes_cliente.append(nombre_imagen)

        # Enviar correo al pasajero con su tiquete
        enviar_correo_imagenes(pasajero.correoElectronico, "Su tiquete aéreo Avialink", "Adjunto encontrará su tiquete aéreo", [nombre_imagen])

    # Enviar correo al cliente con todos los tiquetes
    cliente = db.query(_models.Cliente).filter(_models.Cliente.idUsuario == usuario.idUsuario).first()
    enviar_correo_imagenes(cliente.correoElectronico, "Tiquetes aéreos Avialink", "Adjunto encontrará sus tiquetes aéreos", imagenes_cliente)

# Enviar correo con imagenes
def enviar_correo_imagenes(destinatario: str, subject: str, cuerpo_mensaje: str, imagenes: list = None):
    """
    Envía un correo electrónico con soporte opcional para imágenes.
    
    :param destinatario: Dirección de correo del destinatario
    :param subject: Asunto del correo
    :param cuerpo_mensaje: Cuerpo del mensaje de texto
    :param imagenes: Lista opcional de rutas de archivos de imagen
    """
    smtp_server = 'smtp.gmail.com'
    smtp_port = 587
    sender_email = 'soporte.avialink@gmail.com'
    sender_password = 'ashh vuls mops fxgf'

    # Crear el mensaje
    mensaje = MIMEMultipart()
    mensaje['From'] = sender_email
    mensaje['To'] = destinatario  
    mensaje['Subject'] = subject

    # Agregar cuerpo del mensaje
    mensaje.attach(MIMEText(cuerpo_mensaje, 'plain'))

    # Agregar imágenes si se proporcionan
    # Agregar imágenes si se proporcionan
    if imagenes:
        for nombre_imagen in imagenes:
            try:
                with open(nombre_imagen, 'rb') as archivo_imagen:
                    img = MIMEImage(archivo_imagen.read(), name=os.path.basename(nombre_imagen))
                    mensaje.attach(img)
            except Exception as e:
                print(f'Error al adjuntar imagen {nombre_imagen}: {e}')

    try:
        # Conectar al servidor SMTP
        servidor = smtplib.SMTP(smtp_server, smtp_port)
        servidor.starttls()  # Iniciar la conexión segura
        servidor.login(sender_email, sender_password)  # Iniciar sesión

        # Enviar el correo
        servidor.send_message(mensaje)
        print('Correo enviado exitosamente!')

    except Exception as e:
        print(f'Error al  enviar el correo: {e}')

    finally:
        servidor.quit()  # Cerrar la conexión


def historial_compras(usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual),
                      db: Session = Depends(get_db)):
    tiquetes_comprados_realizados = db.query(_models.Tiquetes).\
    join(_models.Vuelo, _models.Tiquetes.vuelo_id == _models.Vuelo.id).\
    filter(
        _models.Tiquetes.usuario_id == usuario_actual.idUsuario,
        _models.Tiquetes.estado == "Comprado",
        _models.Vuelo.estado == "Realizado"  # Filtramos por el estado del vuelo
    ).all()

    tiquetes_comprados_por_realizar = db.query(_models.Tiquetes).\
    join(_models.Vuelo, _models.Tiquetes.vuelo_id == _models.Vuelo.id).\
    filter(
        _models.Tiquetes.usuario_id == usuario_actual.idUsuario,
        _models.Tiquetes.estado == "Comprado",
        _models.Vuelo.estado == "Programado"  # Filtramos por el estado del vuelo
    ).all()

    return tiquetes_comprados_realizados, tiquetes_comprados_por_realizar


def vuelos_carrito(usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual),
                   db: Session = Depends(get_db)):
    
    tiquetes_carrito = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario_actual.idUsuario,
                                                         _models.Tiquetes.estado == "EnCarrito").all()
    
    if not tiquetes_carrito:
        raise HTTPException(status_code=404, detail="No hay tiquetes en el carrito")

    vuelos_carrito = {}

    for tiquete in tiquetes_carrito:
        vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == tiquete.vuelo_id).first()
        # Usa el ID como clave principal
        if vuelo.id not in vuelos_carrito:
            vuelos_carrito[vuelo.id] = {
                'vuelo': vuelo,
                'clases': {},
                'total': 0
            }
        
        # Agrega o incrementa el contador para la clase
        if tiquete.clase not in vuelos_carrito[vuelo.id]['clases']:
            vuelos_carrito[vuelo.id]['clases'][tiquete.clase] = 1

            maletas = db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).all()
            total_maletas = 0
            if maletas:
                total_maletas = sum(maleta.precio for maleta in maletas)
            vuelos_carrito[vuelo.id]['total'] += tiquete.precio - total_maletas
        else:
            vuelos_carrito[vuelo.id]['clases'][tiquete.clase] += 1

            maletas = db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).all()
            total_maletas = 0
            if maletas:
                total_maletas = sum(maleta.precio for maleta in maletas)
            vuelos_carrito[vuelo.id]['total'] += tiquete.precio - total_maletas

    
    return vuelos_carrito

# Verificar si un usuario tiene información completa (Reservó un vuelo)
def verificar_informacion_completa(id_vuelo: str,
                                   clase: str,
                                   usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual),
                                   db: Session = Depends(get_db)):
    
    # Consulta los tiquetes del usuario para el vuelo y clase especificados
    tiquetes_usuario = db.query(_models.Tiquetes).filter(
        _models.Tiquetes.usuario_id == usuario_actual.idUsuario,
        _models.Tiquetes.vuelo_id == id_vuelo,
        _models.Tiquetes.clase == clase
    ).all()
    
    # Verifica si el usuario tiene tiquetes para este vuelo
    if not tiquetes_usuario:
        raise HTTPException(status_code=404, detail="No se encontraron tiquetes para este usuario en este vuelo")
    
    # Verifica si todos los tiquetes tienen información completa
    completa_info = all(tiquete.asiento_id is not None and 
                        tiquete.numeroAsiento is not None and 
                        tiquete.pasajero_id is not None for tiquete in tiquetes_usuario)

    # Consulta todos los tiquetes del vuelo para contar el total de pasajeros
    total_tiquetes_vuelo = db.query(_models.Tiquetes).filter(
        _models.Tiquetes.vuelo_id == id_vuelo
    ).count()

    # Verifica si el total de tiquetes no excede el máximo permitido
    if total_tiquetes_vuelo > 5: 
        raise HTTPException(status_code=400, detail="El número máximo de pasajeros para este vuelo ya ha sido alcanzado.")
    
    return completa_info


#Ruta para completar información
def completar_información_carrito(datos: _schemas.CompletarInformacion, 
                                  usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual),
                                  db: Session = Depends(get_db)):
    
    # Verificar si el usuario ya completó la información
    if verificar_informacion_completa(datos.idVuelo, datos.clase, usuario_actual, db):
        raise HTTPException(status_code=400, detail="Ya completaste la información para este vuelo")
    
    # Verificar si el usuario tiene tiquetes en el carrito
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario_actual.idUsuario,
                                                 _models.Tiquetes.vuelo_id == datos.idVuelo,
                                                 _models.Tiquetes.clase == datos.clase,
                                                 _models.Tiquetes.estado == "EnCarrito").all()
    
    if not tiquetes:
        raise HTTPException(status_code=404, detail="No se encontraron tiquetes para este usuario en este vuelo")
    
    # Verificar si el número de pasajeros es igual al número de tiquetes en el carrito
    if len(datos.pasajeros) != len(tiquetes):
        raise HTTPException(status_code=400, detail="El número de pasajeros no coincide con el número de tiquetes en el carrito")

    # Verificar que cada pasajero tenga un número de documento único para este vuelo
    for pasajero_data in datos.pasajeros:
        pasajero_existente = db.query(_models.Pasajero).filter(
            _models.Pasajero.vuelo_id == datos.idVuelo,
            _models.Pasajero.numeroDocumento == pasajero_data.numeroDocumento
        ).first()
        if pasajero_existente:
            raise HTTPException(status_code=400, detail=f"El pasajero con documento {pasajero_data.numeroDocumento} ya está registrado para este vuelo")
    
    # Crear un pasajero por cada tiquete
    for pasajero_data, tiquete in zip(datos.pasajeros, tiquetes): # Iterar sobre ambos al mismo tiempo
        pasajero = _models.Pasajero(
            tipoDocumento=pasajero_data.tipoDocumento,
            numeroDocumento=pasajero_data.numeroDocumento,
            nombre=pasajero_data.nombre,
            apellido=pasajero_data.apellido,
            fechaNacimiento=pasajero_data.fechaNacimiento,
            telefono=pasajero_data.telefono,
            correoElectronico=pasajero_data.correoElectronico,
            genero=pasajero_data.genero,
            nombreContacto=pasajero_data.nombreContacto,
            correoContacto=pasajero_data.correoContacto,
            vuelo_id=datos.idVuelo,
            usuario_id=usuario_actual.idUsuario,
            tiquete_id=tiquete.id
        )
        db.add(pasajero)

        asientos_disponibles = db.query(_models.Asiento).filter(
            _models.Asiento.clase == tiquete.clase, 
            _models.Asiento.vuelo_id == tiquete.vuelo_id, 
            _models.Asiento.estado == "Disponible"
        ).all()

        if not asientos_disponibles:
            raise HTTPException(status_code=404, detail="No hay asientos disponibles")

        db.flush() # Forzar la creación del ID del pasajero
        tiquete.pasajero_id = pasajero.id

        asiento = random.choice(asientos_disponibles)
        asiento.estado = "Reservado"
        asiento.cliente_id = tiquete.usuario_id
        tiquete.asiento_id = asiento.id

        maleta = _models.Maleta(
            peso=10, # De mano por defecto
            tipo=1,
            precio=0,
            tiquete_id=tiquete.id
        )
        db.add(maleta)

        numero_asiento = asiento.id.split("-")[1]
        tiquete.numeroAsiento = numero_asiento
        
    db.commit()
    return {"detail": "Información completada correctamente"}



#--------------------------------------------------------------------------------------------------------------------
from PIL import Image, ImageDraw, ImageFont
import os

class GeneradorTiquete:
    _instancia = None  # Atributo de clase para almacenar la instancia

    def __new__(cls, *args, **kwargs):
        if cls._instancia is None:
            cls._instancia = super().__new__(cls)
        return cls._instancia

    def __init__(self):
        self.ancho = 1000
        self.alto = 500
        self.color_fondo = (255, 255, 255)  # Blanco
        self.color_texto = (0, 0, 0)        # Negro
        self.color_header = (239, 35, 60)   # Rojo
        
    def crear_tiquete(self, datos_tiquete, nombre_archivo="tiquete.png"):
        """
        Crea una imagen de un tiquete aéreo
        
        Args:
            datos_tiquete (dict): Diccionario con los datos del tiquete
            nombre_archivo (str): Nombre del archivo de imagen a generar
        """
        # Crear imagen en blanco
        imagen = Image.new('RGB', (self.ancho, self.alto), self.color_fondo)
        dibujo = ImageDraw.Draw(imagen)
        
        # Intentar cargar fuentes, si no están disponibles usar default
        try:
            fuente_titulo = ImageFont.truetype("arial.ttf", 36)
            fuente_normal = ImageFont.truetype("arial.ttf", 20)
            fuente_pequena = ImageFont.truetype("arial.ttf", 16)
        except:
            # Si no encuentra las fuentes, usar default
            fuente_titulo = ImageFont.load_default()
            fuente_normal = ImageFont.load_default()
            fuente_pequena = ImageFont.load_default()

        # Dibujar header
        dibujo.rectangle([0, 0, self.ancho, 80], fill=self.color_header)
        dibujo.text((20, 20), "TIQUETE AÉREO - AEROLÍNEAS AVIALINK", font=fuente_titulo, fill=(255, 255, 255))

        # Información principal
        y_pos = 100
        izquierda = 50
        centro = 400
        derecha = 700

        # Origen - Destino
        dibujo.text((izquierda, y_pos), f"ORIGEN", font=fuente_normal, fill=self.color_texto)
        dibujo.text((centro, y_pos), "→", font=fuente_normal, fill=self.color_texto)
        dibujo.text((derecha, y_pos), f"DESTINO", font=fuente_normal, fill=self.color_texto)
        
        y_pos += 30
        dibujo.text((izquierda, y_pos), datos_tiquete.get('origen', ''), font=fuente_titulo, fill=self.color_texto)
        dibujo.text((derecha, y_pos), datos_tiquete.get('destino', ''), font=fuente_titulo, fill=self.color_texto)

        # Información del pasajero y vuelo
        y_pos += 80
        dibujo.text((izquierda, y_pos), f"Pasajero: {datos_tiquete.get('nombre_pasajero', '')}", 
                    font=fuente_normal, fill=self.color_texto)
        dibujo.text((derecha, y_pos), f"Vuelo: {datos_tiquete.get('numero_vuelo', '')}", 
                    font=fuente_normal, fill=self.color_texto)

        y_pos += 40
        dibujo.text((izquierda, y_pos), f"Fecha: {datos_tiquete.get('fecha', '')}", 
                    font=fuente_normal, fill=self.color_texto)
        dibujo.text((derecha, y_pos), f"Hora: {datos_tiquete.get('hora', '')}", 
                    font=fuente_normal, fill=self.color_texto)

        y_pos += 40
        dibujo.text((izquierda, y_pos), f"Asiento: {datos_tiquete.get('asiento', '')}", 
                    font=fuente_normal, fill=self.color_texto)
        dibujo.text((derecha, y_pos), f"Puerta: {datos_tiquete.get('puerta', '')}", 
                    font=fuente_normal, fill=self.color_texto)

        y_pos += 40
        dibujo.text((izquierda, y_pos), f"Clase: {datos_tiquete.get('clase', '')}", 
                    font=fuente_normal, fill=self.color_texto)
        dibujo.text((derecha, y_pos), f"Embarque: {datos_tiquete.get('hora_embarque', '')}", 
                    font=fuente_normal, fill=self.color_texto)

        # Número de tiquete en la parte inferior
        y_pos = self.alto - 60
        dibujo.text((centro - 100, y_pos), f"Código de reserva #: {datos_tiquete.get('numero_tiquete', '')}", 
                    font=fuente_normal, fill=self.color_texto)

        return imagen
    
#----------------------------------------------------------------------------------------------------------------------
    
def obtener_reserva(id_reserva: int, usuario: _schemas.UsuarioLogin, db: Session):
    reserva = db.query(_models.Tiquetes).filter(_models.Tiquetes.id == id_reserva).first()

    if not reserva:
        raise HTTPException(status_code=404, detail="Reserva no encontrada")

    # Verificar que la reserva pertenece al usuario actual
    if reserva.usuario_id != usuario.idUsuario:
        raise HTTPException(status_code=403, detail="No tienes permiso para ver esta reserva")

    # Incluir la información de los pasajeros
    pasajeros = db.query(_models.Pasajero).filter(_models.Pasajero.tiquete_id == reserva.id).all()

    # Convertir los pasajeros a un formato adecuado para la respuesta
    pasajeros_data = [
        {
            "tipoDocumento": pasajero.tipoDocumento,
            "numeroDocumento": pasajero.numeroDocumento,
            "nombre": pasajero.nombre,
            "apellido": pasajero.apellido,
            "fechaNacimiento": pasajero.fechaNacimiento,
            "telefono": pasajero.telefono,
            "correoElectronico": pasajero.correoElectronico,
            "genero": pasajero.genero,
            "nombreContacto": pasajero.nombreContacto,
            "correoContacto": pasajero.correoContacto
        }
        for pasajero in pasajeros
    ]

    return {
        "id_reserva": reserva.id,
        "id_vuelo": reserva.vuelo_id,
        "cantidad_pasajeros": len(pasajeros),
        "tipo_clase": reserva.clase,
        "pasajeros": pasajeros_data
    }

def pasajeros_vuelo(id_vuelo: str, clase: str, usuario: _schemas.UsuarioLogin, db: Session):
    tiquetes = db.query(_models.Tiquetes).filter(
        _models.Tiquetes.usuario_id == usuario.idUsuario,
        _models.Tiquetes.vuelo_id == id_vuelo,
        _models.Tiquetes.clase == clase,
        _models.Tiquetes.estado == "Reservado"
    ).all()

    if not tiquetes:
        return {"detail": "No hay tiquetes en mis reservas para este vuelo"}

    pasajeros = []
    for tiquete in tiquetes:
        pasajero = db.query(_models.Pasajero).filter(_models.Pasajero.tiquete_id == tiquete.id).first()
        if pasajero:
            pasajeros.append(pasajero)

    detail = {
        "id_vuelo": id_vuelo,
        "cantidad_pasajeros": len(pasajeros),
        "tipo_clase": clase,
        "pasajeros": pasajeros
    }

    return detail

def reintegracion_vuelo(id_vuelo_cancelado: str, usuario: _schemas.UsuarioLogin, db: Session):
    # Obtener el vuelo cancelado
    vuelo_cancelado = db.query(_models.Vuelo).filter(_models.Vuelo.id == id_vuelo_cancelado).first()
    
    if not vuelo_cancelado:
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")

    # Buscar vuelos similares (mismo origen y destino) en diferentes fechas
    vuelos_similares = db.query(_models.Vuelo).filter(
        _models.Vuelo.ciudadOrigen == vuelo_cancelado.ciudadOrigen,
        _models.Vuelo.ciudadDestino == vuelo_cancelado.ciudadDestino,
        _models.Vuelo.fecha != vuelo_cancelado.fecha,
        _models.Vuelo.estado == "Programado"
    ).all()

    if not vuelos_similares:
        return {"detail": "No hay vuelos disponibles para reubicación"}

    return vuelos_similares

def confirmar_reubicacion(id_vuelo_nuevo: str, id_tiquete: int, db: Session):
    # Obtener el tiquete y el nuevo vuelo
    tiquete = db.query(_models.Tiquetes).filter(_models.Tiquetes.id == id_tiquete).first()
    vuelo_nuevo = db.query(_models.Vuelo).filter(_models.Vuelo.id == id_vuelo_nuevo).first()

    if not tiquete or not vuelo_nuevo:
        raise HTTPException(status_code=404, detail="Tiquete o vuelo no encontrado")

    # Actualizar el tiquete con el nuevo vuelo
    tiquete.vuelo_id = vuelo_nuevo.id
    tiquete.fecha = vuelo_nuevo.fecha
    tiquete.estado = "Reubicado"

    db.commit()
    db.refresh(tiquete)

    return {"detail": "Reubicación confirmada", "tiquete": tiquete}

# Obtener un pasajero espefícico
def obtener_pasajero(id_pasajero: int, db: Session):
    pasajero = db.query(_models.Pasajero).filter(_models.Pasajero.tiquete_id == id_pasajero).first()
    
    if not pasajero:
        raise HTTPException(status_code=404, detail="Pasajero no encontrado")

    return pasajero

# Obtener precio de una maleta según su tipo
def obtener_precio_maleta(tipo: int, db: Session):
    #Buscar una de las maletas, ya que todas manejan los mismos precios
    maleta = None
    if tipo == 1:
        maleta = db.query(_models.Maleta).filter(_models.Maleta.id == 1).first()
        if not maleta:
            raise HTTPException(status_code=404, detail="Maleta no encontrada")
    elif tipo == 2:
        maleta = db.query(_models.Maleta).filter(_models.Maleta.id == 2).first()
        if not maleta:
            raise HTTPException(status_code=404, detail="Maleta no encontrada")
        
    if maleta is None:
        return HTTPException(status_code=404, detail="Maleta no encontrada")
    
    return maleta.precio


# Obtener precio de un tiquete
def obtener_precio_tiquete(id_tiquete: int, db: Session):
    tiquete = db.query(_models.Tiquetes).filter(_models.Tiquetes.id == id_tiquete).first()
    
    if not tiquete:
        raise HTTPException(status_code=404, detail="Tiquete no encontrado")

    return tiquete.precio 

# Obtener total del carrito
def precio_total_carrito(usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual),
                         db: Session = Depends(get_db)):
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario_actual.idUsuario,
                                                 _models.Tiquetes.estado == "EnCarrito").all()
    
    if not tiquetes:
        raise HTTPException(status_code=404, detail="No hay tiquetes en el carrito")
    
    total = sum(tiquete.precio for tiquete in tiquetes)
    total_maletas = 0
    for tiquete in tiquetes:
        maletas = db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).all()
        if maletas:
            total_maletas += sum(maleta.precio for maleta in maletas)
    return total-total_maletas, total_maletas

# Obtener total de maletas del carrito
def precio_total_maletas(usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual),
                         db: Session = Depends(get_db)):
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario_actual.idUsuario,
                                                 _models.Tiquetes.estado == "EnCarrito").all()
    
    if not tiquetes:
        raise HTTPException(status_code=404, detail="No hay tiquetes en el carrito")
    
    total_maletas = 0
    for tiquete in tiquetes:
        maletas = db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).all()
        total_maletas += sum(maleta.precio for maleta in maletas)
    
    return total_maletas

# Verificar si agregó maletas para ese vuelo con esa clase
def verificar_maletas(id_vuelo: str, clase: str, usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual),
                      db: Session = Depends(get_db)):
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario_actual.idUsuario,
                                                 _models.Tiquetes.vuelo_id == id_vuelo,
                                                 _models.Tiquetes.clase == clase,
                                                 _models.Tiquetes.estado == "EnCarrito").all()
    
    if not tiquetes:
        return HTTPException(status_code=404, detail="No hay tiquetes en el carrito para este vuelo")
    
    contadores1 = []
    contadores2 = []
    for tiquete in tiquetes:
        maletas = db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).all()
        if maletas:
            contador1 = 0
            contador2 = 0
            for maletas in maletas:
                if maletas.tipo == 1:
                    contador1 += 1
                elif maletas.tipo == 2:
                    contador2 += 1
            contadores1.append(contador1)
            contadores2.append(contador2)

    if all(contador == 1 for contador in contadores1) and all(contador == 0 for contador in contadores2): # Si solo hay una maleta de tipo 1
        return False
    else:
        return True
    
# Obtener vuelos programados
def vuelos_programados(db: Session = Depends(get_db)):
    vuelos = db.query(_models.Vuelo).filter(_models.Vuelo.estado == "Programado").all()
    return vuelos

# Crear promociones
def crear_promocion(datos, db):
    if datos["precioClaseEconomica"] < 0 or datos["precioPrimeraClase"] < 0:
        raise HTTPException(status_code=400, detail="Los precios deben ser mayores a 0")
    
    vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == datos["idVuelo"]).first()
    if not vuelo:
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")
    
    promociones = db.query(_models.Promociones).filter(_models.Promociones.id_vuelo == datos["idVuelo"]).all()
    clases_existentes = {promocion.clase for promocion in promociones}

    # Solo agregar nuevas promociones si no existen
    if datos['precioClaseEconomica'] != 0 and "ClaseEconomica" not in clases_existentes:
        nueva_promocion = _models.Promociones(
            id_vuelo=datos['idVuelo'],
            clase="ClaseEconomica",
        )
        db.add(nueva_promocion)

    if datos['precioPrimeraClase'] != 0 and "PrimeraClase" not in clases_existentes:
        nueva_promocion = _models.Promociones(
            id_vuelo=datos['idVuelo'],
            clase="PrimeraClase",
        )
        db.add(nueva_promocion)

    # Actualizar los precios del vuelo
    vuelo.costoClaseEconomica = datos['precioClaseEconomica']
    vuelo.costoPrimeraClase = datos['precioPrimeraClase']
    
    # Guardar cambios en la base de datos
    db.commit()

    return {"detail": "Promoción creada correctamente"}

# Obtener el número de asientos de un vuelo dentro de una promoción
def tiquetes_promocion(idVuelo: str, clase: str, db: Session = Depends(get_db)):
    promociones = db.query(_models.Promociones).filter(_models.Promociones.id_vuelo == idVuelo, _models.Promociones.clase == clase).all()
    
    promociones_vuelo = []
    for promocion in promociones:
        if promocion.id_vuelo == idVuelo and promocion.clase == clase:
            promociones_vuelo.append(promocion)

    if not promociones_vuelo:
        return HTTPException(status_code=404, detail="No hay promociones para este vuelo")

    asientos_disponibles = db.query(_models.Asiento).filter(_models.Asiento.vuelo_id == idVuelo, _models.Asiento.clase == clase, _models.Asiento.estado == "Disponible").count()
    return asientos_disponibles

# Obtener vuelos promocionados
def vuelos_promocionados(db: Session = Depends(get_db)):
    promociones = db.query(_models.Promociones).all()
    
    if not promociones:
        return HTTPException(status_code=404, detail="No hay vuelos promocionados")
    
    vuelos_promocionados = []
    for promocion in promociones:
        vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == promocion.id_vuelo, _models.Vuelo.estado == "Programado").first()
        if vuelo:
            vuelos_promocionados.append((vuelo, promocion.clase))

    return vuelos_promocionados

# Cancelar una compra y devolver el dinero al medio de pago
def cancelar_compra(id_vuelo: str, clase: str, usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual), db: Session = Depends(get_db)):
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario_actual.idUsuario,
                                                 _models.Tiquetes.vuelo_id == id_vuelo,
                                                 _models.Tiquetes.clase == clase,
                                                 _models.Tiquetes.estado == "Comprado").all()
    
    if not tiquetes:
        raise HTTPException(status_code=404, detail="No hay tiquetes comprados para este vuelo")
    
    tarjetas = []
    for tiquete in tiquetes:
        tiquete.estado = "Cancelado"
        asiento = db.query(_models.Asiento).filter(_models.Asiento.id == tiquete.asiento_id).first()
        if asiento:
            asiento.estado = "Disponible"
            asiento.cliente_id = None

        tiquete.asiento_id = None
        tiquete.numeroAsiento = None
        tiquete.pasajero_id = None

        maletas = db.query(_models.Maleta).filter(_models.Maleta.tiquete_id == tiquete.id).all()
        for maleta in maletas:
            db.delete(maleta)

        #Devolver el dinero al medio de pago
        compra = db.query(_models.Compra).filter(_models.Compra.tiquete_id == tiquete.id).first()
        tarjeta = db.query(_models.Tarjeta).filter(_models.Tarjeta.id == compra.tarjeta_id).first()
        tarjetas.append((tarjeta, tiquete.precio))

        db.delete(compra)

    for tarjeta, precio in tarjetas:
        #Verificar si la tarjeta es credito o debito
        if tarjeta.tipoTarjeta == "Credito":
            tarjeta.cupo += precio
        else:
            tarjeta.saldo += precio

    db.commit()
    return {"detail": "El dinero ha sido devuelto al medio de pago"}

# Obtener vuelo por medio de un tiquete
def vuelo_checkin_rapido(datos: _schemas.VueloCheckInRapido, db: Session = Depends(get_db)):
    if datos.idTiquete:
        tiquete = db.query(_models.Tiquetes).filter(_models.Tiquetes.id == datos.idTiquete).first()
        if not tiquete:
            raise HTTPException(status_code=404, detail="Tiquete no encontrado")
        
        vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == tiquete.vuelo_id).first()
        if not vuelo:
            raise HTTPException(status_code=404, detail="Vuelo no encontrado")

        # buscar pasajero del tiquete
        pasajero = db.query(_models.Pasajero).filter(_models.Pasajero.tiquete_id == tiquete.id).first()
        if not pasajero:
            raise HTTPException(status_code=404, detail="Pasajero no encontrado")

        if pasajero.CheckIn == True: # Si ya hizo check-in
            puede_checkin = False
        else:
            puede_checkin = True

        if vuelo.tipoVuelo == "Internacional":
            # El check-in para vuelos internacionales se realiza 3 horas antes
            fecha_hora = datetime.combine(vuelo.fecha, vuelo.hora)
            ahora = datetime.now()
            tiempo_minimo = fecha_hora - timedelta(hours=3)

            if ahora > tiempo_minimo:
                puede_checkin = False
        
        if vuelo.tipoVuelo == "Nacional":
            # El check-in para vuelos nacionales se realiza 1 hora antes
            fecha_hora = datetime.combine(vuelo.fecha, vuelo.hora)
            ahora = datetime.now()
            tiempo_minimo = fecha_hora - timedelta(hours=1)

            if ahora > tiempo_minimo:
                puede_checkin = False

        return vuelo, tiquete.clase, puede_checkin, tiquete.id

    if datos.documentoPasajero:
        pasajeros = db.query(_models.Pasajero).filter(_models.Pasajero.numeroDocumento == datos.documentoPasajero).all()
        if not pasajeros:
            raise HTTPException(status_code=404, detail="Pasajero no encontrado")
        
        # Obtener los tiquetes del pasajero
        tiquetes = []
        for pasajero in pasajeros:
            tiquete = db.query(_models.Tiquetes).filter(_models.Tiquetes.id == pasajero.tiquete_id).first()
            if tiquete:
                tiquetes.append(tiquete)
        
        if not tiquetes:
            raise HTTPException(status_code=404, detail="Tiquete no encontrado")
        
        vuelos = []
        clases = []  # Lista para almacenar las clases
        estados_checkin = []  # Lista para almacenar los estados de check-in
        ids_tiquetes = []  # Lista para almacenar los ids de los tiquetes

        for tiquete in tiquetes:
            vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == tiquete.vuelo_id).first()
            if vuelo:
                vuelos.append(vuelo)
                clases.append(tiquete.clase)  # Agregar la clase del tiquete
                ids_tiquetes.append(tiquete.id)  # Agregar el id del tiquete

                #Buscar el pasajero del tiquete
                pasajero = db.query(_models.Pasajero).filter(_models.Pasajero.tiquete_id == tiquete.id).first()
                puede_checkin = True
                if pasajero.CheckIn == True: # Si ya hizo check-in
                    puede_checkin = False
                else:
                    puede_checkin = True

                if vuelo.tipoVuelo == "Internacional":
                    fecha_hora = datetime.combine(vuelo.fecha, vuelo.hora)
                    ahora = datetime.now()
                    tiempo_minimo = fecha_hora - timedelta(hours=3)

                    if ahora > tiempo_minimo:
                        puede_checkin = False
                
                if vuelo.tipoVuelo == "Nacional":
                    fecha_hora = datetime.combine(vuelo.fecha, vuelo.hora)
                    ahora = datetime.now()
                    tiempo_minimo = fecha_hora - timedelta(hours=1)

                    if ahora > tiempo_minimo:
                        puede_checkin = False
                
                estados_checkin.append(puede_checkin)  # Agregar el estado de check-in
        
        return vuelos, clases, estados_checkin, ids_tiquetes
            

def verificar_cambio_silla(datos: _schemas.VueloCheckInRapido, db: Session = Depends(get_db)):
    if datos.idTiquete:
        tiquete = db.query(_models.Tiquetes).filter(_models.Tiquetes.id == datos.idTiquete).first()
        if not tiquete:
            raise HTTPException(status_code=404, detail="Tiquete no encontrado")
        
        asiento_id = tiquete.numeroAsiento
        
        #Verificar si el vuelo ya ha sido realizado
        vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == tiquete.vuelo_id).first()
        if vuelo.estado == "Realizado":
            raise HTTPException(status_code=400, detail="El vuelo ya ha sido realizado, no se pueden hacer cambios de silla")
        
        #Obtener el usuario relacionado con el tiquete
        usuario_titular = db.query(_models.Usuario).filter(_models.Usuario.idUsuario == tiquete.usuario_id).first()

        #Buscar entre las reservas del mismo vuelo del tiquete
        reserva = db.query(_models.Reserva).filter(_models.Reserva.usuario_id == usuario_titular.idUsuario, _models.Reserva.vuelo_id == tiquete.vuelo_id, _models.Reserva.clase == tiquete.clase).first()
        if not reserva:
            return tiquete.clase, asiento_id #No hay reservas para este vuelo, se puede cambiar de silla
        
        #Buscar en la lista de tiquetes de la reserva si se encuentra el id de este tiquete
        tiquetes_reserva = reserva.tiquetes
        for id_tiquete in tiquetes_reserva:
            id_tiquete = int(id_tiquete)
            if id_tiquete == datos.idTiquete:
                return None #No se puede cambiar de silla si está en la lista de tiquetes de la reserva
            else:
                return tiquete.clase, asiento_id #Se puede cambiar de silla si no está en la lista de tiquetes de la reserva

    if datos.documentoPasajero:
        pasajero = db.query(_models.Pasajero).filter(_models.Pasajero.numeroDocumento == datos.documentoPasajero).first()
        if not pasajero:
            raise HTTPException(status_code=404, detail="Pasajero no encontrado")
        
        tiquete = db.query(_models.Tiquetes).filter(_models.Tiquetes.id == pasajero.tiquete_id).first()
        if not tiquete:
            raise HTTPException(status_code=404, detail="Tiquete no encontrado")
        
        asiento_id = tiquete.numeroAsiento

        #Verificar si el vuelo ya ha sido realizado
        vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == tiquete.vuelo_id).first()
        if vuelo.estado == "Realizado":
            raise HTTPException(status_code=400, detail="El vuelo ya ha sido realizado, no se pueden hacer cambios de silla")
        
        #Obtener el usuario relacionado con el tiquete
        usuario_titular = db.query(_models.Usuario).filter(_models.Usuario.idUsuario == tiquete.usuario_id).first()

        #Buscar entre las reservas del mismo vuelo del tiquete
        reserva = db.query(_models.Reserva).filter(_models.Reserva.usuario_id == usuario_titular.idUsuario, _models.Reserva.vuelo_id == tiquete.vuelo_id, _models.Reserva.clase == tiquete.clase).first()
        if not reserva:
            return tiquete.clase, asiento_id #No hay reservas para este vuelo, se puede cambiar de silla
        
        #Buscar en la lista de tiquetes de la reserva si se encuentra el id de este tiquete
        tiquetes_reserva = reserva.tiquetes
        for id_tiquete in tiquetes_reserva:
            id_tiquete = int(id_tiquete)
            if id_tiquete == datos.idTiquete:
                return None #No se puede cambiar de silla si está en la lista de tiquetes de la reserva
            else:
                return tiquete.clase, asiento_id #Se puede cambiar de silla si no está en la lista de tiquetes de la reserva

def crear_foro(usuario: _schemas.UsuarioLogin, db: Session):
    administradores = db.query(_models.Administrador).all()
    if not administradores:
        raise HTTPException(status_code=404, detail="No hay administradores en el sistema")
    
    chats_creados = []

    for administrador in administradores:
        if administrador.nombre != None:
            # Verificar si ya existe un chat entre el usuario y el administrador
            chat_existente = db.query(_models.Chat).filter(
                (_models.Chat.usuario_id_1 == usuario.idUsuario) & 
                (_models.Chat.usuario_id_2 == administrador.idUsuario) &
                (_models.Chat.estado != "desactivado")
            ).first()

            if not chat_existente:
                # Crear un nuevo chat si no existe
                nuevo_chat = _models.Chat(
                    usuario_id_1=usuario.idUsuario,
                    usuario_id_2=administrador.idUsuario,
                    estado='disponible'  # Estado inicial
                )
                db.add(nuevo_chat)
                db.commit()  # Commit aquí para cada chat creado

                datos_chat = {
                    "id_chat": nuevo_chat.id,
                    "nombre_administrador": administrador.nombre,
                    "apellido_administrador": administrador.apellido,
                    "estado": nuevo_chat.estado
                }
                chats_creados.append(datos_chat)

    if not chats_creados:
        return {"detail": "No se crearon nuevos chats, todos ya existían."}

    return {"detail": "Chats creados correctamente.", "chat": chats_creados}

def crear_mensaje_foro(usuario: _schemas.UsuarioLogin, mensaje: _schemas.CrearMensajeForo, db: Session):
    # Verificar si ya existe un mensaje en el foro
    mensaje_existente = db.query(_models.Mensaje).filter(_models.Mensaje.chat_id == mensaje.chat_id).first()
    
    if mensaje_existente:
        raise HTTPException(status_code=400, detail="Ya existe un mensaje en este foro. Solo se permite un mensaje principal por foro.")

    # Si no existe, crear el nuevo mensaje
    nuevo_mensaje = _models.Mensaje(
        chat_id=mensaje.chat_id,
        titulo=mensaje.titulo,
        descripcion=mensaje.mensaje,
        archivos=mensaje.archivos
    )
    
    db.add(nuevo_mensaje)
    db.commit()

    mensaje_data = {
        "chat_id": nuevo_mensaje.chat_id,
        "titulo": nuevo_mensaje.titulo,
        "descripcion": nuevo_mensaje.descripcion,
        "archivos": nuevo_mensaje.archivos,
        "fecha_creacion": nuevo_mensaje.fecha_envio
    }

    return mensaje_data

def obtener_mensajes_foro(id_foro: int,
                           usuario: _schemas.UsuarioLogin = Depends(get_usuario_actual),
                           db: Session = Depends(get_db)):
    # Verificar si el foro existe
    foro = db.query(_models.Chat).filter(_models.Chat.id == id_foro).first()
    if not foro:
        raise HTTPException(status_code=404, detail="Foro no encontrado")
    
    # Obtener todos los mensajes del foro
    mensajes = db.query(_models.Mensaje).filter(_models.Mensaje.chat_id == id_foro).all()
    
    # Formatear los mensajes y sus respuestas
    mensajes_formateados = []
    for mensaje in mensajes:
        # Obtener las respuestas para cada mensaje
        respuestas = db.query(_models.Respuesta).filter(_models.Respuesta.mensaje_id == mensaje.id).all()
        
        # Formatear las respuestas
        respuestas_formateadas = [
            {
                "id_respuesta": respuesta.id,
                "respuesta": respuesta.respuesta,
                "fecha_creacion": respuesta.fecha_envio,  # Asegúrate de tener esta columna en el modelo Respuesta
                "Nombre": db.query(_models.Usuario).filter(_models.Usuario.idUsuario == respuesta.usuario_id).first().nombre,
            }
            for respuesta in respuestas
        ]
        
        # Agregar el mensaje formateado junto con sus respuestas
        mensajes_formateados.append({
            "id_mensaje": mensaje.id,
            "chat_id": mensaje.chat_id,
            "titulo": mensaje.titulo,
            "descripcion": mensaje.descripcion,
            "archivos": mensaje.archivos,
            "fecha_creacion": mensaje.fecha_envio,
            "respuestas": respuestas_formateadas  # Incluir las respuestas aquí
        })

    return mensajes_formateados

def responder_mensaje_foro(id_mensaje: int, respuesta: _schemas.ResponderMensajeForo, db: Session, usuario: _schemas.UsuarioLogin = Depends(get_usuario_actual)):
    mensaje_foro = db.query(_models.Mensaje).filter(_models.Mensaje.id == id_mensaje).first()
    if not mensaje_foro:
        raise HTTPException(status_code=404, detail="Mensaje no encontrado")
    
    foro = db.query(_models.Chat).filter(_models.Chat.id == mensaje_foro.chat_id).first()
    if not foro:
        raise HTTPException(status_code=404, detail="Foro no encontrado")
    
    if usuario.tipoUsuario == "Administrador" and foro.usuario_id_2 != usuario.idUsuario:
        if foro.estado != "tomado":  # Solo cambiar el estado si no está ya tomado y el administrador es el asignado
            foro.estado = "tomado"
            db.commit()

            # Desactivar otros foros del mismo cliente
            otros_foros = db.query(_models.Chat).filter(
                _models.Chat.usuario_id_1 == foro.usuario_id_1,
                _models.Chat.id != foro.id  # Excluir el foro actual
            ).all()

            for otro_foro in otros_foros:
                db.delete(otro_foro)  # Eliminar el foro

            db.commit()  # Guardar cambios en todos los foros desactivados
        else:
            raise HTTPException(status_code=400, detail="Foro ya ha sido tomado por otro administrador")

    respuesta_mensaje = _models.Respuesta(
        mensaje_id = id_mensaje,
        respuesta = respuesta.respuesta,
        usuario_id = usuario.idUsuario
    )
    db.add(respuesta_mensaje)
    db.commit()

    respuesta_data = {
        "mensaje_id": respuesta_mensaje.mensaje_id,
        "respuesta": respuesta_mensaje.respuesta,
        "fecha_creacion": respuesta_mensaje.fecha_envio
    }

    return respuesta_data

# Verificar si la última respuesta de un mensaje es de un administrador
def verificar_administrador_respuesta(id_mensaje: int, db: Session):
    mensaje = db.query(_models.Mensaje).filter(_models.Mensaje.id == id_mensaje).first()
    if not mensaje:
        raise HTTPException(status_code=404, detail="Mensaje no encontrado")
    
    respuestas = db.query(_models.Respuesta).filter(_models.Respuesta.mensaje_id == id_mensaje).all()
    if not respuestas:
        return False
    
    # Obtener la última respuesta por fecha de envío
    ultima_respuesta = max(respuestas, key=lambda respuesta: respuesta.fecha_envio)

    #Obtener los administradores
    administradores = db.query(_models.Administrador).filter(_models.Administrador.nombre != None).all()
    if not administradores:
        raise HTTPException(status_code=404, detail="No hay administradores en el sistema")
    
    for administrador in administradores:
        if ultima_respuesta.usuario_id == administrador.idUsuario:
            return True
    
    return False


#Cliente
def obtener_foros(usuario: _schemas.UsuarioLogin = Depends(get_usuario_actual),
    db: Session = Depends(get_db)):
    if usuario.tipoUsuario == "Cliente":
        foros = db.query(_models.Chat).filter(_models.Chat.usuario_id_1 == usuario.idUsuario, _models.Chat.estado != "desactivado").all()
        foros_data = []
        for foro in foros:
            foros_data.append({
                "id_foro": foro.id,
                "nombre_administrador": db.query(_models.Administrador).filter(_models.Administrador.idUsuario == foro.usuario_id_2).first().nombre,
                "apellido_administrador": db.query(_models.Administrador).filter(_models.Administrador.idUsuario == foro.usuario_id_2).first().apellido,
                "estado": foro.estado
            })
        return foros_data
    else:
        foros = db.query(_models.Chat).filter(_models.Chat.usuario_id_2 == usuario.idUsuario, _models.Chat.estado != "desactivado").all()
        foros_data = []
        for foro in foros:
            foros_data.append({
                "id_foro": foro.id,
                "nombre_cliente": db.query(_models.Usuario).filter(_models.Usuario.idUsuario == foro.usuario_id_1).first().nombre,
                "apellido_cliente": db.query(_models.Usuario).filter(_models.Usuario.idUsuario == foro.usuario_id_1).first().apellido,
                "estado": foro.estado
            })
        return foros_data

def cerrar_foro(id_foro: int, 
                usuario: _schemas.UsuarioLogin = Depends(get_usuario_actual), 
                db: Session = Depends(get_db)):
    # Verificar si el usuario es un administrador
    if usuario.tipoUsuario != "Administrador":
        raise HTTPException(status_code=403, detail="No tienes permiso para cerrar este foro.")

    # Verificar si el foro existe
    foro = db.query(_models.Chat).filter(_models.Chat.id == id_foro).first()
    if not foro:
        raise HTTPException(status_code=404, detail="Foro no encontrado.")
    
    # Cambiar el estado del foro a 'desactivado'
    foro.estado = "desactivado"
    
    db.commit()  # Guardar los cambios en la base de datos

    return {"detail": "Foro cerrado correctamente."}


def obtener_foros_desactivados(usuario: _schemas.UsuarioLogin = Depends(get_usuario_actual), db: Session = Depends(get_db)):
    if usuario.tipoUsuario == "Cliente":
        foros = db.query(_models.Chat).filter(_models.Chat.usuario_id_1 == usuario.idUsuario, _models.Chat.estado == "desactivado").all()
        foros_data = []
        for foro in foros:
            foros_data.append({
                "id_foro": foro.id,
                "nombre_administrador": db.query(_models.Administrador).filter(_models.Administrador.idUsuario == foro.usuario_id_2).first().nombre,
                "apellido_administrador": db.query(_models.Administrador).filter(_models.Administrador.idUsuario == foro.usuario_id_2).first().apellido,
                "estado": foro.estado
            })
        return foros_data
    else:
        foros = db.query(_models.Chat).filter(_models.Chat.usuario_id_2 == usuario.idUsuario, _models.Chat.estado == "desactivado").all()
        foros_data = []
        for foro in foros:
            foros_data.append({
                "id_foro": foro.id,
                "nombre_cliente": db.query(_models.Usuario).filter(_models.Usuario.idUsuario == foro.usuario_id_1).first().nombre,
                "apellido_cliente": db.query(_models.Usuario).filter(_models.Usuario.idUsuario == foro.usuario_id_1).first().apellido,
                "estado": foro.estado
            })
        return foros_data

def vuelo_checkin_identificacion(datos: _schemas.VueloCheckInIdentificacion, db: Session = Depends(get_db), usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual)):
    tiquete = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario_actual.idUsuario, _models.Tiquetes.vuelo_id == datos.idVuelo, _models.Tiquetes.estado == "Comprado", _models.Tiquetes.clase == datos.clase).first()
    if tiquete:
        if not tiquete:
            raise HTTPException(status_code=404, detail="Tiquete no encontrado")

        pasajero = db.query(_models.Pasajero).filter(_models.Pasajero.tiquete_id == tiquete.id).first()
        if not pasajero:
            raise HTTPException(status_code=404, detail="Pasajero no encontrado")
        
        usuario = db.query(_models.Usuario).filter(_models.Usuario.idUsuario == usuario_actual.idUsuario).first()
        if pasajero.numeroDocumento != usuario.dni:
            raise HTTPException(status_code=403, detail="Ese no es tu número de documento")
        
        vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == tiquete.vuelo_id).first()
        if not vuelo:
            raise HTTPException(status_code=404, detail="Vuelo no encontrado")

        if vuelo.tipoVuelo == "Internacional":
            # El check-in para vuelos internacionales se realiza 3 horas antes
            fecha_hora = datetime.combine(vuelo.fecha, vuelo.hora)
            ahora = datetime.now()
            tiempo_minimo = fecha_hora - timedelta(hours=3)

            if ahora > tiempo_minimo:
                raise HTTPException(status_code=400, detail="El tiempo para realizar el check-in ha expirado")
        
        if vuelo.tipoVuelo == "Nacional":
            # El check-in para vuelos nacionales se realiza 1 hora antes
            fecha_hora = datetime.combine(vuelo.fecha, vuelo.hora)
            ahora = datetime.now()
            tiempo_minimo = fecha_hora - timedelta(hours=1)

            if ahora > tiempo_minimo:
                raise HTTPException(status_code=400, detail="El tiempo para realizar el check-in ha expirado")
            
        lista_pasajeros = []

        #Buscar entre las reservas del mismo vuelo del tiquete
        reserva = db.query(_models.Reserva).filter(_models.Reserva.usuario_id == usuario_actual.idUsuario, _models.Reserva.vuelo_id == tiquete.vuelo_id, _models.Reserva.clase == tiquete.clase).first()
        if not reserva:
            #No hay reservas para este vuelo, se puede cambiar de silla, crear reserva
            nueva_reserva = _models.Reserva(
                usuario_id = usuario_actual.idUsuario,
                vuelo_id = vuelo.id,
                clase = tiquete.clase
            )

            db.add(nueva_reserva)
            db.commit()

            lista_pasajeros = []
            pasajeros_del_usuario = db.query(_models.Pasajero).filter(_models.Pasajero.usuario_id == usuario_actual.idUsuario, _models.Pasajero.vuelo_id == vuelo.id).all()
            for pasajero in pasajeros_del_usuario:
                tiquete_pasajero = db.query(_models.Tiquetes).filter(_models.Tiquetes.id == pasajero.tiquete_id).first()
                if tiquete_pasajero.clase == tiquete.clase:
                    lista_pasajeros.append(pasajero)

            for pasajero in lista_pasajeros:
                nueva_reserva.tiquetes.append(pasajero.tiquete_id)

            db.commit()

        else:
            tiquetes_reserva = reserva.tiquetes

            #Devolver los datos de todos los pasajeros de ese vuelo, con la clase del tiquete y del usuario
            pasajeros = db.query(_models.Pasajero).filter(_models.Pasajero.vuelo_id == vuelo.id, _models.Pasajero.usuario_id == usuario_actual.idUsuario).all()
            lista_pasajeros = []

            for pasajero in pasajeros:
                tiquete_pasajero = db.query(_models.Tiquetes).filter(_models.Tiquetes.id == pasajero.tiquete_id).first()
                
                #Buscar en la lista de tiquetes de la reserva si se encuentra el id de este tiquete
                for id_tiquete in tiquetes_reserva:
                    id_tiquete = int(id_tiquete)
                    if id_tiquete == tiquete_pasajero.id:
                        continue #No se puede cambiar de silla si está en la lista de tiquetes de la reserva
                    else:
                        lista_pasajeros.append(pasajero) #Se puede cambiar de silla si no está en la lista de tiquetes de la reserva

                if tiquete_pasajero.clase != tiquete.clase and tiquete_pasajero in lista_pasajeros:
                    lista_pasajeros.remove(pasajero)

        return vuelo, tiquete.clase, lista_pasajeros
    
def asiento(vuelo: str, numeroAsiento: str, db: Session = Depends(get_db)):
    cadena = f"{vuelo}-{numeroAsiento}" 
    asiento = db.query(_models.Asiento).filter(_models.Asiento.id == cadena).first()
    if not asiento:
        raise HTTPException(status_code=404, detail="Asiento no encontrado")
    
    return asiento
    
def asiento_tiquete(id_tiquete: int, db: Session = Depends(get_db)):
    tiquete = db.query(_models.Tiquetes).filter(_models.Tiquetes.id == id_tiquete).first()
    if not tiquete:
        raise HTTPException(status_code=404, detail="Tiquete no encontrado")
    
    cadena = f"{tiquete.vuelo_id}-{tiquete.numeroAsiento}"
    asiento = db.query(_models.Asiento).filter(_models.Asiento.id == cadena).first()
    if not asiento:
        raise HTTPException(status_code=404, detail="Asiento no encontrado")
    
    return asiento

def asiento_id(id_asiento: str, db: Session = Depends(get_db)):
    asiento = db.query(_models.Asiento).filter(_models.Asiento.id == id_asiento).first()
    if not asiento:
        raise HTTPException(status_code=404, detail="Asiento no encontrado")
    
    return asiento


def cambiar_silla(datos: _schemas.CambiarSilla, db: Session = Depends(get_db)):
    # Obtener el tiquete
    tiquete = db.query(_models.Tiquetes).filter(
        _models.Tiquetes.id == datos.idTiquete,
        _models.Tiquetes.estado == "Comprado"
    ).first()
    
    if not tiquete:
        raise HTTPException(status_code=404, detail="Tiquete no encontrado")
    
    # Obtener pasajero del tiquete
    pasajero = db.query(_models.Pasajero).filter(_models.Pasajero.tiquete_id == tiquete.id).first()
    if not pasajero:
        raise HTTPException(status_code=404, detail="Pasajero no encontrado")
    
    if pasajero.CheckIn:  # Si ya hizo check-in
        raise HTTPException(status_code=400, detail="El pasajero ya ha hecho check-in, no se puede cambiar de silla")

    # Buscar el nuevo asiento
    cadena = f"{tiquete.vuelo_id}-{datos.numeroAsiento}"
    asiento = db.query(_models.Asiento).filter(_models.Asiento.id == cadena, _models.Asiento.clase == tiquete.clase).first()
    
    if not asiento:
        raise HTTPException(status_code=404, detail="Asiento no encontrado o no es de la misma clase del tiquete")
    
    if asiento.estado != "Disponible":
        raise HTTPException(status_code=400, detail="El asiento ya está ocupado")
    
    # Cambiar estado del nuevo asiento
    asiento.estado = "Comprado"
    asiento.cliente_id = tiquete.usuario_id

    # Cambiar estado del asiento anterior
    asiento_anterior = db.query(_models.Asiento).filter(_models.Asiento.id == tiquete.asiento_id).first()
    
    if asiento_anterior:
        asiento_anterior.estado = "Disponible"
        asiento_anterior.cliente_id = None

    # Actualizar el ID del asiento en el tiquete
    tiquete.asiento_id = asiento.id
    tiquete.numeroAsiento = datos.numeroAsiento

    # Manejo de reservas
    usuario_titular = db.query(_models.Usuario).filter(_models.Usuario.idUsuario == tiquete.usuario_id).first()
    
    # Buscar reserva existente
    reserva = db.query(_models.Reserva).filter(
        _models.Reserva.usuario_id == usuario_titular.idUsuario,
        _models.Reserva.vuelo_id == tiquete.vuelo_id,
        _models.Reserva.clase == tiquete.clase
    ).first()

    if not reserva:
        # No hay reservas, crear una nueva
        nueva_reserva = _models.Reserva(
            usuario_id=usuario_titular.idUsuario,
            vuelo_id=tiquete.vuelo_id,
            clase=tiquete.clase
        )
        
        db.add(nueva_reserva)
        db.commit()  # Hacer commit solo una vez al final
        # Agregar solo el ID del tiquete a la lista
        nueva_reserva.tiquetes.append(tiquete.id)
    else:
        # Agregar el tiquete a la reserva existente si no está ya presente
        if tiquete.id not in reserva.tiquetes:
            reserva.tiquetes.append(tiquete.id)

    db.commit()  # Hacer commit solo una vez al final

    return {"detail": "Silla cambiada correctamente"}
            
def verificar_cambio_silla_identificacion(datos: _schemas.VueloCheckInIdentificacion, db: Session = Depends(get_db), usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual)):
    vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == datos.idVuelo).first()
    if not vuelo:
        raise HTTPException(status_code=404, detail="Vuelo no encontrado")
    
    tiquetes = db.query(_models.Tiquetes).filter(_models.Tiquetes.usuario_id == usuario_actual.idUsuario, _models.Tiquetes.vuelo_id == datos.idVuelo, _models.Tiquetes.estado == "Comprado", _models.Tiquetes.clase == datos.clase).all()
    if not tiquetes:
        raise HTTPException(status_code=404, detail="Tiquetes no encontrados")
    
    #Buscar una de las reservas del mismo vuelo del tiquete
    reserva = db.query(_models.Reserva).filter(_models.Reserva.usuario_id == usuario_actual.idUsuario, _models.Reserva.vuelo_id == datos.idVuelo, _models.Reserva.clase == datos.clase).first()

    if not reserva:
        return {"detail": "Todos los tiquetes están disponibles para cambiar de silla"}
    else:
        tiquetes_reserva = reserva.tiquetes
        lista_pasajeros_pueden_cambiar = []
        lista_pasajeros_no_pueden_cambiar = []
        for tiquete in tiquetes:
            for id_tiquete in tiquetes_reserva:
                id_tiquete = int(id_tiquete)
                if tiquete.id == id_tiquete:
                    lista_pasajeros_no_pueden_cambiar.append(tiquete)
                else:
                    lista_pasajeros_pueden_cambiar.append(tiquete)

        return {"pasajeros_pueden_cambiar": lista_pasajeros_pueden_cambiar, "pasajeros_no_pueden_cambiar": lista_pasajeros_no_pueden_cambiar}
        
def checkin(datos: _schemas.CheckIn, db: Session = Depends(get_db)):
    # Obtener los números de documento recibidos
    numeros_documento_recibidos = [pasajero.numeroDocumento for pasajero in datos.pasajeros]

    # Consultar los pasajeros reales que coincidan con el vuelo y clase, y cuyos números de documento estén en la lista recibida
    pasajeros_reales = (
        db.query(_models.Pasajero)
        .join(_models.Tiquetes, _models.Pasajero.tiquete_id == _models.Tiquetes.id)
        .filter(
            _models.Pasajero.vuelo_id == datos.idVuelo,
            _models.Tiquetes.clase == datos.clase,
            _models.Pasajero.numeroDocumento.in_(numeros_documento_recibidos)  # Filtrar por número de documento
        )
        .all()
    )

    if not pasajeros_reales:
        raise HTTPException(status_code=404, detail="Pasajeros no encontrados")

    # Verificar que cada pasajero real coincida con el recibido
    for pasajero, pasajero_recibido in zip(pasajeros_reales, datos.pasajeros):
        if pasajero.numeroDocumento != pasajero_recibido.numeroDocumento:
            raise HTTPException(status_code=403, detail="Número de documento incorrecto")
        if pasajero.tipoDocumento != pasajero_recibido.tipoDocumento:
            raise HTTPException(status_code=403, detail="Tipo de documento incorrecto")
        if pasajero.nombre != pasajero_recibido.Nombres:
            raise HTTPException(status_code=403, detail="Nombre incorrecto")
        if pasajero.apellido != pasajero_recibido.Apellidos:
            raise HTTPException(status_code=403, detail="Apellido incorrecto")

        # Marcar el check-in como realizado
        pasajero.CheckIn = True

        db.commit()  # Guardar cambios en la base de datos

    generador = GeneradorPasabordo()
    for pasajero in pasajeros_reales:
        # Generar un pasabordo individual para cada pasajero
        ruta_archivo = generador.generar_pasabordo(pasajero, datos.idVuelo, datos.clase, db)

        # Enviar el pasabordo por correo electrónico
        enviar_correo_pasabordos(pasajero.correoElectronico, "Pasabordo", "Adjunto se encuentra su pasabordo.", [ruta_archivo])

    return {"detail": "Check-in realizado correctamente"}


        
#----------------------------------------------------------------------------    

from fpdf import FPDF

class GeneradorPasabordo:
    _instancia = None  # Atributo de clase para almacenar la instancia

    def __new__(cls, *args, **kwargs):
        if cls._instancia is None:
            cls._instancia = super().__new__(cls)
        return cls._instancia

    def generar_pasabordo(self, pasajero, id_vuelo, clase, db):
        carpeta = "pasabordos"
        if not os.path.exists(carpeta):
            os.makedirs(carpeta)

        tiquete = db.query(_models.Tiquetes).filter(_models.Tiquetes.id == pasajero.tiquete_id).first()
        vuelo = db.query(_models.Vuelo).filter(_models.Vuelo.id == id_vuelo).first()
        
        if not tiquete:
            raise HTTPException(status_code=404, detail="Tiquete no encontrado")
        if not vuelo:
            raise HTTPException(status_code=404, detail="Vuelo no encontrado")

        pdf = FPDF()
        pdf.add_page()
        pdf.set_font("Arial", 'B', 16)
        pdf.cell(0, 10, 'PASABORDO', 0, 1, 'C')
        pdf.ln(10)  # Salto de línea
        
        # Información del pasajero
        pdf.set_font("Arial", '', 12)
        pdf.cell(0, 10, f'Nombre: {pasajero.nombre}', 0, 1)
        pdf.cell(0, 10, f'Vuelo: {id_vuelo}', 0, 1)
        pdf.cell(0, 10, f'Clase: {clase}', 0, 1)
        pdf.cell(0, 10, f'Asiento: {tiquete.numeroAsiento}', 0, 1)
        pdf.cell(0, 10, f'Fecha: {vuelo.fecha}', 0, 1)
        pdf.cell(0, 10, f'Hora de embarque: {vuelo.hora}', 0, 1)
        
        # Espacio final
        pdf.ln(20)

        # Guardar el archivo PDF en la carpeta "pasabordos"
        ruta_archivo = os.path.join(carpeta, f"pasabordo_{pasajero.numeroDocumento}.pdf")
        pdf.output(ruta_archivo)

        return ruta_archivo

 
#----------------------------------------------------------------------------
from email.mime.application import MIMEApplication


def enviar_correo_pasabordos(destinatario: str, subject: str, cuerpo_mensaje: str, pasabordos: list = None):
    """
    Envía un correo electrónico con soporte opcional para pasabordos en PDF.
    
    :param destinatario: Dirección de correo del destinatario
    :param subject: Asunto del correo
    :param cuerpo_mensaje: Cuerpo del mensaje de texto
    :param pasabordos: Lista opcional de rutas de archivos PDF de pasabordos
    """
    smtp_server = 'smtp.gmail.com'
    smtp_port = 587
    sender_email = 'soporte.avialink@gmail.com'
    sender_password = 'ashh vuls mops fxgf'  # Asegúrate de manejar las contraseñas de forma segura

    # Crear el mensaje
    mensaje = MIMEMultipart()
    mensaje['From'] = sender_email
    mensaje['To'] = destinatario  
    mensaje['Subject'] = subject

    # Agregar cuerpo del mensaje
    mensaje.attach(MIMEText(cuerpo_mensaje, 'plain'))

    # Agregar pasabordos si se proporcionan
    if pasabordos:
        for nombre_pasabordo in pasabordos:
            try:
                with open(nombre_pasabordo, 'rb') as archivo_pasabordo:
                    adjunto = MIMEApplication(archivo_pasabordo.read(), name=os.path.basename(nombre_pasabordo))
                    adjunto['Content-Disposition'] = f'attachment; filename="{os.path.basename(nombre_pasabordo)}"'
                    mensaje.attach(adjunto)
            except Exception as e:
                print(f'Error al adjuntar pasabordo {nombre_pasabordo}: {e}')

    try:
        # Conectar al servidor SMTP
        servidor = smtplib.SMTP(smtp_server, smtp_port)
        servidor.starttls()  # Iniciar la conexión segura
        servidor.login(sender_email, sender_password)  # Iniciar sesión

        # Enviar el correo
        servidor.send_message(mensaje)
        print('Correo enviado exitosamente!')

    except Exception as e:
        print(f'Error al enviar el correo: {e}')

    finally:
        servidor.quit()  # Cerrar la conexión


def vuelos_recomendados(usuario_actual: _schemas.UsuarioLogin = Depends(get_usuario_actual), db: Session = Depends(get_db)):
    # Consulta para obtener los vuelos más frecuentes del usuario
    resultados = (
        db.query(
            _models.Vuelo,  # Cambiar a query de vuelos completos
            func.count(_models.Compra.id).label("frecuencia")
        )
        .join(_models.Tiquetes, _models.Tiquetes.vuelo_id == _models.Vuelo.id)
        .join(_models.Compra, _models.Compra.tiquete_id == _models.Tiquetes.id)
        .filter(_models.Tiquetes.usuario_id == usuario_actual.idUsuario)
        .group_by(_models.Vuelo.id)
        .order_by(func.count(_models.Compra.id).desc())
        .limit(3)
        .all()
    )

    # Si no hay al menos 3 vuelos recomendados, devolver lista vacía
    if len(resultados) < 3:
        return []

    # Convertir resultados a la estructura deseada
    vuelos_recomendados = [
        {
            "id": vuelo.id,
            "tipoVuelo": vuelo.tipoVuelo,
            "ciudadDestino": vuelo.ciudadDestino,
            "costoClaseEconomica": vuelo.costoClaseEconomica,
            "estado": vuelo.estado,
            "tiempoVuelo": vuelo.tiempoVuelo,
            "fecha": vuelo.fecha.isoformat(),  # Convertir fecha a string
            "hora": vuelo.hora.strftime("%H:%M:%S"),  # Convertir hora a string
            "ciudadOrigen": vuelo.ciudadOrigen,
            "costoPrimeraClase": vuelo.costoPrimeraClase,
            "capacidad": vuelo.capacidad
        } for vuelo, frecuencia in resultados
    ]

    return vuelos_recomendados

def asientos_vuelo(id_vuelo: str, db: Session = Depends(get_db)):
    asientos = db.query(_models.Asiento).filter(_models.Asiento.vuelo_id == id_vuelo).all()
    if not asientos:
        raise HTTPException(status_code=404, detail="Asientos no encontrados")
    
    asientos_formateados = []
    for asiento in asientos:
        asientos_formateados.append({
            "id": asiento.id,
            "estado": asiento.estado,
            "clase": asiento.clase,
            "cliente_id": asiento.cliente_id
        })
    
    return asientos_formateados