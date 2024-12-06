from database import SessionLocal  # Importa tu sesión de base de datos
import models  # Asegúrate de importar los modelos correctamente
import services

# Crear una instancia de la sesión
db = SessionLocal()

try:
    # Mostrar todos los tiquetes y los pasajeros
    # Del pasajero 1 convertir su CheckIn a False
    tiquetes = db.query(models.Tiquetes).all()
    for tiquete in tiquetes:
        print(tiquete.id, tiquete.pasajero_id)

    pasajeros = db.query(models.Pasajero).all()
    for pasajero in pasajeros:
        print(pasajero.id, pasajero.CheckIn)

    tiquete = db.query(models.Tiquetes).filter(models.Tiquetes.id == 1).first()
    asiento = db.query(models.Asiento).filter(models.Asiento.id == tiquete.asiento_id).first()
    print(f"El pasajero {tiquete.pasajero_id} con el asiento {asiento.id}")

    #Mostrar asiento con este id: QP5OYU-A19
    asiento = db.query(models.Asiento).filter(models.Asiento.id == "8VLU8J-B24").first()
    print(f"El asiento {asiento.id} con el estado {asiento.estado}, cliente {asiento.cliente_id}")
    asiento = db.query(models.Asiento).filter(models.Asiento.id == "8VLU8J-B25").first()
    print(f"El asiento {asiento.id} con el estado {asiento.estado}, cliente {asiento.cliente_id}")

    #Reserva que tenga el pasajero 1
    reserva = db.query(models.Reserva).filter(models.Reserva.id == 1).first()
    print(f"La reserva {reserva.id}")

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
    models.Tarjeta,
    models.Credito,
    models.Debito,
    models.CorreosSuscritos,
    models.Compra,
    models.EnCarrito,
    models.Promociones,
    models.Maleta,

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