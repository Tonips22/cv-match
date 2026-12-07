# CV Match

Sube tu currículum en PDF, pega una oferta de trabajo y recibe un análisis generado por IA: compatibilidad, palabras clave que faltan, cambios concretos listos para copiar y consejos para superar los filtros automáticos (ATS).

![Pantalla de inicio](docs/inicio.png)
![Resultados (datos de ejemplo)](docs/resultados.png)

## Qué hay detrás

```
Navegador (React)  ──►  Backend (FastAPI)  ──►  Claude API
  formulario            valida la entrada        lee el PDF y devuelve
  resultados            protege la clave         un JSON con formato fijo
```

- **Entrada multimodal:** el PDF se envía directamente a Claude, que lee el texto y la maquetación. No hace falta extraer el texto antes.
- **Respuesta estructurada:** un modelo Pydantic (`backend/app/schemas.py`) define el JSON. Claude está obligado a seguirlo y el SDK lo devuelve ya validado.
- **Prompt separado del código** (`backend/app/prompts.py`), con reglas para no inventar experiencia y defensa frente a instrucciones escondidas en la oferta.
- **Errores traducidos** a mensajes en español. La clave de la API nunca sale del servidor.
- **Privacidad:** el CV se procesa en memoria y no se guarda. Los logs solo registran tiempos y tokens.
- **Tests sin coste:** el backend y el frontend se prueban con un Claude simulado.
- **Desarrollo guiado por especificaciones** con [OpenSpec](https://github.com/Fission-AI/OpenSpec): los requisitos y escenarios están en `openspec/`.

| Parte | Tecnologías |
|---|---|
| Backend | Python 3.14, FastAPI, Pydantic, SDK `anthropic`, pytest |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, lucide-react, Vitest, Testing Library |
| IA | Claude Opus 5.5 (`claude-opus-5-5`) |

## Arrancar en local (Windows)

Necesitas Python 3.13+, Node.js 22+ y una clave de la API de Claude.

**1. Backend** (en una terminal):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env        # y pega tu clave en ANTHROPIC_API_KEY
uvicorn app.main:app --reload
```

La API queda en http://localhost:8000. Su documentación interactiva está en http://localhost:8000/docs.

**2. Frontend** (en otra terminal):

```powershell
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173.

## Tests

```powershell
cd backend;  .\.venv\Scripts\python.exe -m pytest
cd frontend; npm test
```

Ningún test llama a la API real.

## Coste

Cada análisis cuesta aproximadamente **0,08–0,12 $** con Claude Opus 5.5 (un CV de 2-3 páginas y una oferta). El backend muestra en la consola los tokens consumidos en cada análisis. Para gastar menos, cambia `CLAUDE_MODEL` en `backend/.env` a `claude-sonnet-5-5` o `claude-haiku-5-5`.

## Estructura

```
backend/
  app/
    main.py        endpoints y validación de entrada
    analyzer.py    llamada a Claude y traducción de errores
    prompts.py     prompt de sistema
    schemas.py     formato del análisis (Pydantic)
    errors.py      error de la aplicación
  tests/
frontend/
  src/
    App.tsx        estados de la app (idle, loading, success, error)
    api.ts         llamada al backend
    components/    formulario, carga y resultados
openspec/          especificaciones y cambios (OpenSpec)
```

## Próximas fases

1. Streaming: ver el análisis mientras se genera.
2. Tool use: investigar la empresa de la oferta en la web.
3. Evals: medir la calidad del prompt con un conjunto de CVs de prueba.
