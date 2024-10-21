import datetime as _dt
import sqlalchemy as _sql
import sqlalchemy.orm as _orm
import passlib.hash as _hash
from sqlalchemy.dialects.postgresql import ARRAY
import database as _database
from sqlalchemy.orm import relationship, mapped_column

# Clase base para los usuarios en general
class UsuarioGeneral(_database.Base):
    __tablename__ = "UsuarioGeneral"
    idUsuario = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    nombreUsuario = _sql.Column(_sql.String(25), unique=True)
    contrasena = _sql.Column(_sql.String(25))
    tipoUsuario = _sql.Column(_sql.String)
    __mapper_args__ = {'polymorphic_on': tipoUsuario}

    def verificar_contrasena(self, password: str):
        return _hash.bcrypt.verify(password, self.contrasena)   
      
# Clase para los usuarios administrador y cliente
class Usuario(UsuarioGeneral):
    __mapper_args__ = {'polymorphic_identity': 'Usuario'}
    nombre = _sql.Column(_sql.String(75))
    apellido = _sql.Column(_sql.String(75))
    dni = _sql.Column(_sql.String(10))
    fechaNacimiento = _sql.Column(_sql.Date)
    lugarNacimiento = _sql.Column(_sql.String(100))
    genero = _sql.Column(_sql.String)
    correoElectronico = _sql.Column(_sql.String(100), unique=True)
    direccionFacturacion = _sql.Column(_sql.String(100))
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
    #saldo = _sql.Column(_sql.Float)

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
    