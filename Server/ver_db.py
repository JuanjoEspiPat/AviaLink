from database import SessionLocal  # Importa tu sesión de base de datos
import models  # Asegúrate de importar los modelos correctamente

# Crear una instancia de la sesión
db = SessionLocal()

try:
    # Realiza tu consulta
    #admins = db.query(models.Administrador).all()
    #for admin in admins:
        #print(f"\nID: {admin.idUsuario}, Usuario:{admin.nombreUsuario}, Nombre: {admin.nombre}, Apellido: {admin.apellido}, DNI: {admin.dni}, Correo electrónico: {admin.correoElectronico}, Dirección de facturación: {admin.direccionFacturacion}, Fecha de nacimiento: {admin.fechaNacimiento}, Lugar de nacimiento: {admin.lugarNacimiento}, Género: {admin.genero}, Foto: {admin.foto}")
    #clientes = db.query(models.Cliente).all()
    #for cliente in clientes:
        #print(f"\nID: {cliente.idUsuario}, Usuario:{cliente.nombreUsuario}, Nombre: {cliente.nombre}, Apellido: {cliente.apellido}, DNI: {cliente.dni}, Correo electrónico: {cliente.correoElectronico}, Dirección de facturación: {cliente.direccionFacturacion}, Fecha de nacimiento: {cliente.fechaNacimiento}, Lugar de nacimiento: {cliente.lugarNacimiento}, Género: {cliente.genero}, Foto: {cliente.foto}")
    vuelos = db.query(models.Vuelo).all()
    for vuelo in vuelos:
        print(f"\nID: {vuelo.id}, Fecha: {vuelo.fecha}, Hora: {vuelo.hora}, Tipo Vuelo: {vuelo.tipoVuelo}, Ciudad de origen: {vuelo.ciudadOrigen}, Ciudad de destino: {vuelo.ciudadDestino}, Costo clase económica: {vuelo.costoClaseEconomica}, Costo primera clase: {vuelo.costoPrimeraClase}, Capacidad: {vuelo.capacidad}, Estado: {vuelo.estado}")
except Exception as e:
    print(f"Error: {e}")
finally:
    # Cierra la sesión
    db.close()

