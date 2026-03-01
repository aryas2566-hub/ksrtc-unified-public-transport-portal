import sqlite3
import os

db_path = 'c:/Users/aryas/OneDrive/Desktop/Final_project/ksrtc_portal/db.sqlite3'

if not os.path.exists(db_path):
    print(f"Database not found at {db_path}")
    exit()

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

print("--- Concession Applications (Last 5) ---")
try:
    cursor.execute("SELECT id, full_name, document FROM concession_studentconcession ORDER BY id DESC LIMIT 5;")
    rows = cursor.fetchall()
    for row in rows:
        print(f"ID: {row[0]}, Name: {row[1]}, Document: {row[2]}")
except Exception as e:
    print(f"Error: {e}")

conn.close()
