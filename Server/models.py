import datetime as _dt
import sqlalchemy as _sql
import sqlalchemy.orm as _orm
import passlib.hash as _hash
from sqlalchemy.ext.mutable import MutableList
from sqlalchemy import JSON
import database as _database
from sqlalchemy.orm import relationship, mapped_column

# Clase base para los usuarios en general
class UsuarioGeneral(_database.Base):
    __tablename__ = "UsuarioGeneral"
    idUsuario = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    nombreUsuario = _sql.Column(_sql.String, unique=True)
    contrasena = _sql.Column(_sql.String)
    tipoUsuario = _sql.Column(_sql.String)
    __mapper_args__ = {'polymorphic_on': tipoUsuario}

    tiquetes = relationship("Tiquetes", back_populates="usuario", cascade="all, delete-orphan")  # Relación con tiquetes
    pasajeros = relationship("Pasajero", back_populates="usuario", cascade="all, delete-orphan")  # Relación con pasajeros
    reservas = relationship("Reserva", back_populates="usuario", cascade="all, delete-orphan")  # Relación con reservas
    # Relación con los chats iniciados por el usuario
    chats = relationship("Chat", back_populates="usuario_1", foreign_keys='Chat.usuario_id_1')
    # Relación con los chats recibidos por el usuario
    chats_recibidos = relationship("Chat", back_populates="usuario_2", foreign_keys='Chat.usuario_id_2')

    def verificar_contrasena(self, password: str):
        return _hash.bcrypt.verify(password, self.contrasena)   
      
# Clase para los usuarios administrador y cliente
class Usuario(UsuarioGeneral):
    __mapper_args__ = {'polymorphic_identity': 'Usuario'}
    nombre = _sql.Column(_sql.String)
    apellido = _sql.Column(_sql.String)
    dni = _sql.Column(_sql.String)
    fechaNacimiento = _sql.Column(_sql.Date)
    lugarNacimiento = _sql.Column(_sql.String)
    genero = _sql.Column(_sql.String)
    correoElectronico = _sql.Column(_sql.String, unique=True)
    direccionFacturacion = _sql.Column(_sql.String)
    foto = _sql.Column(_sql.String)

# Clase para el usuario root (superusuario)
class Root(UsuarioGeneral):
    __mapper_args__ = {'polymorphic_identity': 'Root'}

# Clase para el usuario cliente
class Cliente(Usuario):
    __mapper_args__ = {'polymorphic_identity': 'Cliente'}
    asientos = relationship(
        "Asiento",
        back_populates="cliente",
        cascade="all, delete-orphan",
        primaryjoin="Cliente.idUsuario == Asiento.cliente_id"
    )
    #suscrito_noticias = _sql.Column(_sql.Boolean)

# Clase para el usuario administrador
class Administrador(Usuario):
    __mapper_args__ = {'polymorphic_identity': 'Administrador'}

# Clase para los asientos
class Asiento(_database.Base):
    __tablename__ = "Asiento"
    id = _sql.Column(_sql.String, primary_key=True)
    clase = _sql.Column(_sql.String)  # ClaseEconomica o PrimeraClase
    estado = _sql.Column(_sql.String)  # Disponible o Reservado o Comprado (Ocupado)
    vuelo_id = _sql.Column(_sql.String, _sql.ForeignKey('Vuelo.id'))  # Relación con vuelo
    vuelo = relationship("Vuelo", back_populates="asientos")  # Relación inversa
    cliente_id = _sql.Column(_sql.Integer, _sql.ForeignKey('UsuarioGeneral.idUsuario'))  # Relación con Usuario
    cliente = relationship('Cliente', back_populates='asientos')  # Relación inversa con Usuario
    tiquetes = relationship("Tiquetes", back_populates="asiento")  # Relación con tiquetes

# Clase para los vuelos
class Vuelo(_database.Base):
    __tablename__ = "Vuelo"
    id = _sql.Column(_sql.String, primary_key=True)
    fecha = _sql.Column(_sql.Date)
    hora = _sql.Column(_sql.Time)
    tipoVuelo = _sql.Column(_sql.String)
    ciudadOrigen = _sql.Column(_sql.String)
    ciudadDestino = _sql.Column(_sql.String)
    costoClaseEconomica = _sql.Column(_sql.Float)
    costoPrimeraClase = _sql.Column(_sql.Float)
    estado = _sql.Column(_sql.String) # Programado, realizado o cancelado
    capacidad = _sql.Column(_sql.Integer)
    tiempoVuelo = _sql.Column(_sql.String)  # Duración del vuelo
    asientos = relationship("Asiento", back_populates="vuelo", cascade="all, delete-orphan")  # Lista de asientos
    tiquetes = relationship("Tiquetes", back_populates="vuelo", cascade="all, delete-orphan")  # Lista de tiquetes
    pasajeros = relationship("Pasajero", back_populates="vuelo", cascade="all, delete-orphan")  # Lista de pasajeros
    reservas = relationship("Reserva", back_populates="vuelo", cascade="all, delete-orphan") # Lista de reservas

# Clase para los tiquetes
class Tiquetes(_database.Base):
    __tablename__ = "Tiquetes"
    id = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    numeroAsiento = _sql.Column(_sql.String)
    clase = _sql.Column(_sql.String)
    precio = _sql.Column(_sql.Float)
    fecha = _sql.Column(_sql.Date) 
    estado = _sql.Column(_sql.String) #Comprado, Reubicado, EnCarrito --> si un se hace una reserva debe pasar a EnCarrito
    maletas = relationship("Maleta", back_populates="tiquete", cascade="all, delete-orphan")
    vuelo_id = _sql.Column(_sql.String, _sql.ForeignKey('Vuelo.id')) 
    vuelo = relationship("Vuelo", back_populates="tiquetes")
    asiento_id = _sql.Column(_sql.String, _sql.ForeignKey('Asiento.id'))
    asiento = relationship("Asiento", back_populates="tiquetes")
    usuario_id = _sql.Column(_sql.Integer, _sql.ForeignKey('UsuarioGeneral.idUsuario'))
    usuario = relationship("UsuarioGeneral", back_populates="tiquetes")
    pasajero_id = _sql.Column(_sql.Integer, _sql.ForeignKey('Pasajero.id'), unique=True)
    pasajero = relationship('Pasajero', 
                            back_populates='tiquete', 
                            uselist=False, 
                            foreign_keys=[pasajero_id],
                            primaryjoin="Tiquetes.pasajero_id == Pasajero.id")
    fecha_creacion = _sql.Column(_sql.DateTime, default=_dt.datetime.now)
    compra = relationship("Compra", back_populates="tiquete", cascade="all, delete-orphan")

# Clase para las compras 
class Compra(_database.Base):
    __tablename__ = "Compra"
    id = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    tiquete_id = _sql.Column(_sql.Integer, _sql.ForeignKey('Tiquetes.id'))  # Relación con Tiquetes
    tiquete = relationship("Tiquetes", back_populates="compra")  # Relación inversa
    tarjeta_id = _sql.Column(_sql.Integer, _sql.ForeignKey('Tarjeta.id'))  # Relación con Tarjeta
    tarjeta = relationship("Tarjeta", back_populates="compras")

# Clase para los tiquetes en carrito (hereda de Tiquetes)
class EnCarrito(Tiquetes):
    __mapper_args__ = {'polymorphic_identity': 'EnCarrito'}

# Clase para las tarjetas de crédito (no hereda de Compra)
class Tarjeta(_database.Base):
    __tablename__ = "Tarjeta"
    id = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    nombreTitular = _sql.Column(_sql.String)
    numeroTarjeta = _sql.Column(_sql.String)
    fechaVencimiento = _sql.Column(_sql.Date)
    codigoSeguridad = _sql.Column(_sql.Integer)
    direccionTitular = _sql.Column(_sql.String)
    tipoTarjeta = _sql.Column(_sql.String)  # Crédito o Débito
    usuario_id = _sql.Column(_sql.Integer, _sql.ForeignKey('UsuarioGeneral.idUsuario'))  # Relación con Usuario

    # Relación con Compra
    compras = relationship("Compra", back_populates="tarjeta", primaryjoin="Tarjeta.id == Compra.tarjeta_id")

    # Restricción compuesta de unicidad en usuario_id y numeroTarjeta
    __table_args__ = (
        _sql.UniqueConstraint('usuario_id', 'numeroTarjeta', name='uq_usuario_tarjeta'),
    )
    __mapper_args__ = {'polymorphic_on': tipoTarjeta}

# Clase para tarjeta de credito
class Credito(Tarjeta):
    __mapper_args__ = {'polymorphic_identity': 'Credito'}
    cupo = _sql.Column(_sql.Float)  # Límite de crédito
    cuotas = _sql.Column(_sql.Integer)  # Número de cuotas

# Clase para tarjeta de debito
class Debito(Tarjeta):
    __mapper_args__ = {'polymorphic_identity': 'Debito'}
    saldo = _sql.Column(_sql.Float)  # Saldo disponible

#Clase para suscribirse al canal de noticias
class CorreosSuscritos(_database.Base):
    __tablename__ = "CorreosSuscritos"
    id_suscrito = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    correo = _sql.Column(_sql.String)

# Clase para guardar los id vuelo de las promociones
class Promociones(_database.Base):
    __tablename__ = "Promociones"
    id_promocion = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    id_vuelo = _sql.Column(_sql.String)
    clase = _sql.Column(_sql.String)

class Pasajero(_database.Base):
    __tablename__ = "Pasajero"
    id = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    tipoDocumento = _sql.Column(_sql.String)
    numeroDocumento = _sql.Column(_sql.String)
    nombre = _sql.Column(_sql.String)
    apellido = _sql.Column(_sql.String)
    fechaNacimiento = _sql.Column(_sql.Date)
    telefono = _sql.Column(_sql.String)
    correoElectronico = _sql.Column(_sql.String)
    genero = _sql.Column(_sql.String)
    nombreContacto = _sql.Column(_sql.String)
    correoContacto = _sql.Column(_sql.String)
    vuelo_id = _sql.Column(_sql.String, _sql.ForeignKey('Vuelo.id'))
    vuelo = relationship("Vuelo", back_populates="pasajeros")
    usuario_id = _sql.Column(_sql.Integer, _sql.ForeignKey('UsuarioGeneral.idUsuario'))  # Relación con Usuario
    usuario = relationship("UsuarioGeneral", back_populates="pasajeros")  # Relación inversa con Usuario
    tiquete_id = _sql.Column(_sql.Integer, _sql.ForeignKey('Tiquetes.id'), unique=True)
    tiquete = relationship('Tiquetes', 
                           back_populates='pasajero', 
                           uselist=False, 
                           foreign_keys="[Tiquetes.pasajero_id]",
                           primaryjoin="Pasajero.id == Tiquetes.pasajero_id")
    CheckIn = _sql.Column(_sql.Boolean, default=False)

# Clase para las maletas
class Maleta(_database.Base):
    __tablename__ = "Maleta"
    id = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    peso = _sql.Column(_sql.Float)
    tipo = _sql.Column(_sql.Integer)
    precio = _sql.Column(_sql.Float)
    tiquete_id = _sql.Column(_sql.Integer, _sql.ForeignKey('Tiquetes.id'))
    tiquete = relationship("Tiquetes", back_populates="maletas") 

# Clase para agrupar tiquetes por reserva (Se usa para identificar a los pasajeros que cambiaron de silla, ya que no se puede depender del inicio de sesión)
class Reserva(_database.Base):
    __tablename__ = "Reserva"
    id = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    usuario_id = _sql.Column(_sql.Integer, _sql.ForeignKey('UsuarioGeneral.idUsuario'))  # Relación con Usuario
    tiquetes = _sql.Column(MutableList.as_mutable(JSON), default=lambda: [])
    clase = _sql.Column(_sql.String)
    usuario = relationship("UsuarioGeneral", back_populates="reservas")  # Relación inversa con UsuarioGeneral
    vuelo_id = _sql.Column(_sql.String, _sql.ForeignKey('Vuelo.id'))
    vuelo = relationship("Vuelo", back_populates="reservas")

# Modelo para Chats
class Chat(_database.Base):
    __tablename__ = "Chat"
    id = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    usuario_id_1 = _sql.Column(_sql.Integer, _sql.ForeignKey('UsuarioGeneral.idUsuario'))
    usuario_id_2 = _sql.Column(_sql.Integer, _sql.ForeignKey('UsuarioGeneral.idUsuario'))
    estado = _sql.Column(_sql.Enum('disponible', 'tomado', 'desactivado', name='estado_chat'), default='disponible') # Estado del chat
    
    usuario_1 = relationship("UsuarioGeneral", foreign_keys=[usuario_id_1], back_populates="chats")
    usuario_2 = relationship("UsuarioGeneral", foreign_keys=[usuario_id_2], back_populates="chats_recibidos")
    
    mensajes = relationship("Mensaje", back_populates="chat", cascade="all, delete-orphan")


# Modelo para Mensajes
class Mensaje(_database.Base):
    __tablename__ = "Mensaje"
    id = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    chat_id = _sql.Column(_sql.Integer, _sql.ForeignKey('Chat.id'))
    titulo = _sql.Column(_sql.String, nullable=True)  # Hacer que el título sea opcional
    descripcion = _sql.Column(_sql.String)
    archivos = _sql.Column(MutableList.as_mutable(JSON), default=lambda: [])  # Lista de archivos opcionales
    fecha_envio = _sql.Column(_sql.DateTime, default=_dt.datetime.now)

    chat = relationship("Chat", back_populates="mensajes")
    respuestas = relationship("Respuesta", back_populates="mensaje", cascade="all, delete-orphan")

# Modelo para los mensajes de respuesta
class Respuesta(_database.Base):
    __tablename__ = "Respuesta"
    id = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    mensaje_id = _sql.Column(_sql.Integer, _sql.ForeignKey('Mensaje.id'))
    respuesta = _sql.Column(_sql.String)  # Descripción de la respuesta
    fecha_envio = _sql.Column(_sql.DateTime, default=_dt.datetime.now)
    usuario_id = _sql.Column(_sql.Integer)  # ID del usuario que envió la respuesta

    mensaje = relationship("Mensaje", back_populates="respuestas")