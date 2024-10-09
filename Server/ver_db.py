from database import SessionLocal  # Importa tu sesión de base de datos
import models  # Asegúrate de importar los modelos correctamente

# Crear una instancia de la sesión
db = SessionLocal()

try:
    # Realiza tu consulta
    usuario_igual = db.query(models.UsuarioGeneral).filter(models.UsuarioGeneral.nombreUsuario == "string", 
                                                           models.UsuarioGeneral.idUsuario != 1).first()
    print(usuario_igual.nombreUsuario, usuario_igual.idUsuario, usuario_igual.nombre, usuario_igual.apellido, usuario_igual.dni, usuario_igual.correoElectronico, usuario_igual.direccionFacturacion, usuario_igual.fechaNacimiento, usuario_igual.lugarNacimiento, usuario_igual.genero, usuario_igual.foto)
    #admins = db.query(models.Administrador).all()
    #for admin in admins:
        #print(f"\nID: {admin.idUsuario}, Usuario:{admin.nombreUsuario}, Nombre: {admin.nombre}, Apellido: {admin.apellido}, DNI: {admin.dni}, Correo electrónico: {admin.correoElectronico}, Dirección de facturación: {admin.direccionFacturacion}, Fecha de nacimiento: {admin.fechaNacimiento}, Lugar de nacimiento: {admin.lugarNacimiento}, Género: {admin.genero}, Foto: {admin.foto}")
    #clientes = db.query(models.Cliente).all()
    #for cliente in clientes:
        #print(f"\nID: {cliente.idUsuario}, Usuario:{cliente.nombreUsuario}, Nombre: {cliente.nombre}, Apellido: {cliente.apellido}, DNI: {cliente.dni}, Correo electrónico: {cliente.correoElectronico}, Dirección de facturación: {cliente.direccionFacturacion}, Fecha de nacimiento: {cliente.fechaNacimiento}, Lugar de nacimiento: {cliente.lugarNacimiento}, Género: {cliente.genero}, Foto: {cliente.foto}")
    #usuario_db = db.query(models.Usuario).filter(models.UsuarioGeneral.nombreUsuario == "ADMIN-2").first()
    #print(f"\nID: {usuario_db.idUsuario}, Usuario:{usuario_db.nombreUsuario}, Nombre: {usuario_db.nombre}, Apellido: {usuario_db.apellido}, DNI: {usuario_db.dni}, Correo electrónico: {usuario_db.correoElectronico}, Dirección de facturación: {usuario_db.direccionFacturacion}, Fecha de nacimiento: {usuario_db.fechaNacimiento}, Lugar de nacimiento: {usuario_db.lugarNacimiento}, Género: {usuario_db.genero}, Foto: {usuario_db.foto}")
    #vuelos = db.query(models.Vuelo).all()
    #for vuelo in vuelos:
        #print(f"\nID: {vuelo.id}, Fecha: {vuelo.fecha}, Hora: {vuelo.hora}, Tipo Vuelo: {vuelo.tipoVuelo}, Ciudad de origen: {vuelo.ciudadOrigen}, Ciudad de destino: {vuelo.ciudadDestino}, Costo clase económica: {vuelo.costoClaseEconomica}, Costo primera clase: {vuelo.costoPrimeraClase}, Capacidad: {vuelo.capacidad}, Estado: {vuelo.estado}")
except Exception as e:
    print(f"Error: {e}")
finally:
    # Cierra la sesión
    db.close()

