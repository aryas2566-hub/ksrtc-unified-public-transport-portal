import sqlite3
import os

db_path = 'c:/Users/aryas/OneDrive/Desktop/Final_project/ksrtc_portal/db.sqlite3'

if not os.path.exists(db_path):
    print(f"Database not found at {db_path}")
    exit()

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

print("--- Routes (All) ---")
try:
    cursor.execute("SELECT id, route_number, source, destination FROM routes_route;")
    rows = cursor.fetchall()
    for row in rows:
        print(f"ID: {row[0]}, Route #: {row[1]}, {row[2]} - {row[3]}")
except Exception as e:
    print(f"Error checking routes: {e}")

print("\n--- Buses (All) ---")
try:
    cursor.execute("SELECT id, bus_number, bus_type FROM routes_bus;")
    rows = cursor.fetchall()
    for row in rows:
        print(f"ID: {row[0]}, Bus #: {row[1]}, Type: {row[2]}")
except Exception as e:
    print(f"Error checking buses: {e}")

conn.close()
