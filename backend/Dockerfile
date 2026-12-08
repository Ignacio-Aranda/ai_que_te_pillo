FROM python:3.12-slim
WORKDIR /app
RUN pip install --no-cache-dir openrouter==1.3.211
COPY servidor.py .
ENV PUERTO=8080
# Sin terminal, Python guarda la salida en un búfer y docker compose logs no
# muestra ni la línea de arranque ni las peticiones hasta que se llena
ENV PYTHONUNBUFFERED=1
EXPOSE 8080
CMD ["python3", "servidor.py"]
