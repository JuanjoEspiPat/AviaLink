from database import SessionLocal  # Importa tu sesión de base de datos
import models  # Asegúrate de importar los modelos correctamente

# Crear una instancia de la sesión
db = SessionLocal()

try:
    # Realiza tu consulta
    #Editar el tiempo de vuelo para los primeros 14 vuelos
    #admins = db.query(models.Administrador).all()
    #for admin in admins:
        #print(f"\nID: {admin.idUsuario}, Usuario:{admin.nombreUsuario}, Nombre: {admin.nombre}, Apellido: {admin.apellido}, DNI: {admin.dni}, Correo electrónico: {admin.correoElectronico}, Dirección de facturación: {admin.direccionFacturacion}, Fecha de nacimiento: {admin.fechaNacimiento}, Lugar de nacimiento: {admin.lugarNacimiento}, Género: {admin.genero}, Foto: {admin.foto}")
    clientes = db.query(models.Cliente).all()
    for cliente in clientes:
        print(f"\nID: {cliente.idUsuario}, Usuario:{cliente.nombreUsuario}, Nombre: {cliente.nombre}, Apellido: {cliente.apellido}, DNI: {cliente.dni}, Correo electrónico: {cliente.correoElectronico}, Dirección de facturación: {cliente.direccionFacturacion}, Fecha de nacimiento: {cliente.fechaNacimiento}, Lugar de nacimiento: {cliente.lugarNacimiento}, Género: {cliente.genero}, Foto: {cliente.foto}")
    #usuario_db = db.query(models.Usuario).filter(models.UsuarioGeneral.nombreUsuario == "ADMIN-2").first()
    #print(f"\nID: {usuario_db.idUsuario}, Usuario:{usuario_db.nombreUsuario}, Nombre: {usuario_db.nombre}, Apellido: {usuario_db.apellido}, DNI: {usuario_db.dni}, Correo electrónico: {usuario_db.correoElectronico}, Dirección de facturación: {usuario_db.direccionFacturacion}, Fecha de nacimiento: {usuario_db.fechaNacimiento}, Lugar de nacimiento: {usuario_db.lugarNacimiento}, Género: {usuario_db.genero}, Foto: {usuario_db.foto}")
    vuelos = db.query(models.Vuelo).all()
    for vuelo in vuelos:
        print(f"\nID: {vuelo.id}, Fecha: {vuelo.fecha}, Hora: {vuelo.hora}, Tipo Vuelo: {vuelo.tipoVuelo}, Ciudad de origen: {vuelo.ciudadOrigen}, Ciudad de destino: {vuelo.ciudadDestino}, Costo clase económica: {vuelo.costoClaseEconomica}, Costo primera clase: {vuelo.costoPrimeraClase}, Capacidad: {vuelo.capacidad}, Estado: {vuelo.estado}")
except Exception as e:
    print(f"Error: {e}")
finally:
    # Cierra la sesión
    db.close()


'''import pandas as pd
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import models  # Asegúrate de que el módulo 'models' contiene las clases de tus tablas

# Configura tu conexión a la base de datos
engine = create_engine('sqlite:///database.db')  # Cambia esto si usas otra base de datos
Session = sessionmaker(bind=engine)
session = Session()

# Lista de modelos que deseas importar
clases_a_importar = [
    models.UsuarioGeneral,
    models.Usuario,
    models.Root,
    models.Cliente,
    models.Administrador,
    models.Asiento,
    models.Vuelo,
]

def importar_data():
    for modelo in clases_a_importar:
        # Usa el nombre de la tabla para leer el archivo CSV
        table_name = modelo.__tablename__
        file_name = f'{table_name}.csv'
        try:
            # Carga los datos desde el archivo CSV
            df = pd.read_csv(file_name)

            # Inserta los datos en la tabla correspondiente
            df.to_sql(table_name, engine, if_exists='append', index=False)
            print(f'Datos importados a la tabla {table_name} desde {file_name}')
        except Exception as e:
            print(f'Error importando {file_name}: {e}')

# Ejecuta la función de importación
importar_data()
'''


'''
import pandas as pd
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import models  # Asegúrate de que el módulo se llama 'models.py'

# Configura tu conexión a la base de datos
engine = create_engine('sqlite:///database.db')  # Cambia esto si usas otra base de datos
Session = sessionmaker(bind=engine)
session = Session()

# Lista de clases que deseas exportar
clases_a_exportar = [
    models.UsuarioGeneral,
    models.Usuario,
    models.Root,
    models.Cliente,
    models.Administrador,
    models.Asiento,
    models.Vuelo,
    # No incluyas Tarjeta, Credito, y Debito
]

def export_data():
    for modelo in clases_a_exportar:
        # Usa el nombre de la tabla para leer los datos
        table_name = modelo.__tablename__
        # Lee la tabla en un DataFrame
        df = pd.read_sql_table(table_name, engine)
        # Exporta a CSV
        df.to_csv(f'{table_name}.csv', index=False)
        print(f'Exportado: {table_name}.csv')

# Ejecuta la función de exportación
export_data()

'''