import os
from dotenv import load_dotenv
import subprocess

load_dotenv()
env = {**os.environ, "ANONYMIZED_TELEMETRY": "false"}

def start_server():
    persist_dir = os.getenv("CHROMA_DATA_DIR", "chroma_data")
    abs_persist_dir = os.path.abspath(persist_dir)

    print(f"--- AVVIO SISTEMA CHROMA DB ---")
    print(f"--- Data dir: {abs_persist_dir} ---")
    print(f"--- Telemetria disabilitata ---")

    try:
        subprocess.run(['chroma', 'run', '--path', abs_persist_dir, '--port', '8000'], env=env)
    except KeyboardInterrupt:
        print("\n--- Server arrestato dall'utente ---")

if __name__ == "__main__":
    start_server()