"""
Error propio de la aplicación.

Cuando algo va mal (archivo no válido, Claude no responde...) lanzamos un
AnalysisError con:
  - status_code: el código HTTP que recibirá el navegador (422, 503...)
  - message: un mensaje en español pensado para el USUARIO, sin detalles internos.

main.py tiene un "manejador" que convierte este error en la respuesta JSON
{"detail": "<mensaje>"}.
"""


class AnalysisError(Exception):
    def __init__(self, status_code: int, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.message = message
