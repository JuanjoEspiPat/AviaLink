from database import SessionLocal  # Importa tu sesión de base de datos
import models  # Asegúrate de importar los modelos correctamente
import services

# Crear una instancia de la sesión
db = SessionLocal()

try:
    #services.enviar_correo_imagenes("luissebastian.conde@utp.edu.co", "Prueba", "Prueba", ["../Client/public/img/Arauca.png", "../Client/public/img/Armenia.png"])
    #Consultar todas las reservas existentes
    #Todos los tiquetes comprados
    tiquetes = db.query(models.Tiquetes).filter(models.Tiquetes.usuario_id == 2, models.Tiquetes.estado == "Reservado").all()
    for tiquete in tiquetes:
        print(f"ID: {tiquete.id}, ID Vuelo: {tiquete.vuelo_id}, ID Pasajero: {tiquete.pasajero_id}, Usuario: {tiquete.usuario_id}, Estado: {tiquete.estado}")

    pasajeros = db.query(models.Pasajero).all()
    for pasajero in pasajeros:
        print(f"ID: {pasajero.id}, Nombre: {pasajero.nombre}, Apellido: {pasajero.apellido}, Cedula: {pasajero.numeroDocumento}, Telefono: {pasajero.telefono}, Correo: {pasajero.correoElectronico}")
    
    asientos_ocupados = db.query(models.Asiento).filter(models.Asiento.estado != "Disponible", models.Asiento.vuelo_id == "K878DI").all()
    for asiento in asientos_ocupados:
        print(f"ID: {asiento.id}, Estado: {asiento.estado}, Vuelo: {asiento.vuelo_id}")

    


    # Eliminar todos los tiquetes
    #db.query(models.Tiquetes).delete()
    #db.commit()
except Exception as e:
    print(f"Error: {e}")
finally:
    # Cierra la sesión
    db.close()

'''
import pandas as pd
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
    models.Pasajero,
    models.Tarjeta,
    models.Credito,
    models.Debito,
    models.CorreosSuscritos,
    models.Compra,
    models.EnCarrito,
    models.Promociones,
    models.Maleta,
    models.Tiquetes,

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
importar_data()'''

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
    models.Tiquetes,
    models.Pasajero,
    models.Tarjeta,
    models.Credito,
    models.Debito,
    models.CorreosSuscritos,
    models.Compra,
    models.EnCarrito,
    models.Promociones,
    models.Maleta,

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