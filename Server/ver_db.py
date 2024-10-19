from database import SessionLocal  # Importa tu sesión de base de datos
import models  # Asegúrate de importar los modelos correctamente

# Crear una instancia de la sesión
db = SessionLocal()

try:
    # Realiza tu consulta
    #Editar el tiempo de vuelo para los primeros 14 vuelos
    # Lista de IDs de vuelos a actualizar y los nuevos tiempos de vuelo
    vuelos_a_actualizar = {
        "VUELO-1": "30min",
        "VUELO-2": "30min",
        "VUELO-3": "5h 55min",
        "VUELO-4": "9h 40min",
        "VUELO-5": "5h 45min",
        "VUELO-8": "50min",
        "VUELO-10": "5min",
        "VUELO-11": "2h 10min",
        "VUELO-12": "8h 40min",
        "VUELO-14": "20min",
    }
    
    # Actualizar cada vuelo con su nuevo tiempo de vuelo
    for vuelo_id, nuevo_tiempo in vuelos_a_actualizar.items():
        db.query(models.Vuelo).filter(models.Vuelo.id == vuelo_id).update({"tiempoVuelo": nuevo_tiempo})
    
    db.commit()  # Aplicar los cambios a la base de datos
    #Borrar todo el contenido de la base de datos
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

