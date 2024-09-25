import datetime as _dt

import sqlalchemy as _sql
import sqlalchemy.orm as _orm
import passlib.hash as _hash

import database as _database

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
    #suscrito_noticias = _sql.Column(_sql.Boolean)
    #saldo = _sql.Column(_sql.Float)

# Clase para el usuario administrador
class Administrador(Usuario):
    __mapper_args__ = {'polymorphic_identity': 'Administrador'}