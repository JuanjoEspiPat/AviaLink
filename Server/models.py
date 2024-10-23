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
    nombreUsuario = _sql.Column(_sql.String, unique=True)
    contrasena = _sql.Column(_sql.String)
    tipoUsuario = _sql.Column(_sql.String)
    __mapper_args__ = {'polymorphic_on': tipoUsuario}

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
    
# Clase para los tiquetes
class Tiquetes(_database.Base):
    __tablename__ = "Tiquetes"
    id = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    numeroAsiento = _sql.Column(_sql.String)
    clase = _sql.Column(_sql.String)
    precio = _sql.Column(_sql.Float)
    fecha = _sql.Column(_sql.Date)
    estado = _sql.Column(_sql.String) #Reservado y comprado 
    numeroMaletas = _sql.Column(_sql.Integer) # Relacion a la clase maletas ITERACION 3
    vuelo_id = _sql.Column(_sql.String, _sql.ForeignKey('Vuelo.id')) # Relacion con vuelo
    vuelo = relationship("Vuelo", back_populates="tiquetes") # Relacion inversa con vuelo
    asiento_id = _sql.Column(_sql.String, _sql.ForeignKey('Asiento.id')) # Relacion con asiento
    asiento = relationship("Asiento", back_populates="tiquetes") # Relacion inversa con asiento
    __mapper_args__ = {'polymorphic_on': estado}

# Clase para las reservas
class Reserva(Tiquetes):
    __mapper_args__ = {'polymorphic_identity': 'Reserva'}

# Clase para las compras
class Compra(Tiquetes):
    __tablename__ = "Compra"
    id = _sql.Column(_sql.Integer, _sql.ForeignKey('Tiquetes.id'), primary_key=True, autoincrement=True)  # Usar el id de Tiquetes
    __mapper_args__ = {
        'polymorphic_identity': 'Compra',  # Definir un identity único
        'inherit_condition': Tiquetes.id == id  # Relacionar el id con el id de Tiquetes
    }
    metodoPago = _sql.Column(_sql.String)  # Crédito o débito
    tarjeta = relationship(
        "Tarjeta",
        back_populates="compras",
        cascade="all, delete-orphan",
        primaryjoin="Compra.id == Tarjeta.compras_id"
    )

# Clase para las tarjetas (credito y debito)
class Tarjeta(_database.Base):  # No hereda de Compra
    __tablename__ = "Tarjeta"
    id = _sql.Column(_sql.Integer, primary_key=True, autoincrement=True)
    nombreTitular = _sql.Column(_sql.String)
    numeroTarjeta = _sql.Column(_sql.String)
    fechaVencimiento = _sql.Column(_sql.Date)
    codigoSeguridad = _sql.Column(_sql.String)
    tipoTarjeta = _sql.Column(_sql.String)
    compras_id = _sql.Column(_sql.Integer, _sql.ForeignKey('Compra.id'))  # Relacion con compra
    compras = relationship("Compra", back_populates="tarjeta")  # Relacion inversa con compra
    
    # Definir la condición de herencia explícitamente
    __mapper_args__ = {
        'polymorphic_identity': 'Tarjeta',
        'inherit_condition': id == Compra.id  # Relaciona el id de Tarjeta con el id de Compra
    }
# Clase para tarjeta de credito
class Credito(Tarjeta):
    __mapper_args__ = {'polymorphic_identity': 'Credito'}
    cupo = _sql.Column(_sql.Float)
    cuotas = _sql.Column(_sql.Integer)