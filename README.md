# Prueba Técnica – Frontend (Next.js + React)

## Contexto

Vas a construir una pequeña aplicación de gestión de tareas, usando un único
proyecto Next.js con Pages Router. No hay un backend separado: la persistencia
y la lógica de servidor las vas a implementar usando las API Routes de
Next.js (`pages/api/...`).

Tienes **75 minutos** para completar la mayor cantidad posible de los
requerimientos. No es necesario que termines todo: valoramos más la calidad
de lo que entregues y tu razonamiento que la cantidad.

Puedes usar la documentación oficial de Next.js y React libremente.

## Modelo de datos

Trabajarás con una entidad `Task` con los siguientes campos:

| Campo         | Tipo                        | Notas               |
| ------------- | --------------------------- | ------------------- |
| `id`          | number                      | autogenerado        |
| `title`       | string                      | requerido           |
| `description` | string                      | opcional            |
| `priority`    | 'low' \| 'medium' \| 'high' | requerido           |
| `completed`   | boolean                     | por defecto `false` |
| `createdAt`   | Date                        | autogenerado        |

## Parte 1 — API Routes (backend dentro de Next.js)

Implementa los siguientes endpoints usando `pages/api`, persistiendo los
datos en **SQLite**:

- `GET /api/tasks` — listar todas las tareas. Debe soportar filtrado
  opcional vía query params, por ejemplo `?completed=true` y
  `?priority=high`.
- `GET /api/tasks/:id` — obtener una tarea por id.
- `POST /api/tasks` — crear una tarea nueva.
- `PATCH /api/tasks/:id` — actualizar una tarea (por ejemplo, marcarla como
  completada o cambiar su prioridad).
- `DELETE /api/tasks/:id` — eliminar una tarea.

Requisitos adicionales:

- Valida el body de las peticiones (por ejemplo, `title` no puede estar
  vacío, `priority` debe ser uno de los valores permitidos).
- Devuelve un código de error apropiado (404) si se intenta obtener,
  actualizar o eliminar una tarea que no existe.

## Parte 2 — Interfaz (frontend)

Sobre el mismo proyecto, construye una interfaz que permita:

- Ver el listado completo de tareas.
- Crear una nueva tarea desde un formulario (título, descripción opcional,
  prioridad).
- Marcar una tarea como completada / no completada.
- Eliminar una tarea.
- Filtrar el listado por estado (completadas / pendientes) y por prioridad.
- Reflejar los cambios en la interfaz sin necesidad de recargar la página
  manualmente.

Puedes decidir libremente si el filtro se resuelve en el cliente (con los
datos ya cargados) o llamando de nuevo a la API con los query params — nos
interesa ver qué enfoque eliges y por qué.

No es necesario un diseño elaborado; prioriza que la funcionalidad esté
completa y el código sea claro.

## Parte 3 — Flujo de trabajo con Git

Antes de escribir código, crea una rama a partir de `main`
(ej. `feature/<tu-nombre>-tasks-app`).

Durante el ejercicio:

- Realiza commits pequeños y descriptivos a medida que avances.

Al finalizar el tiempo (o antes si terminas):

- Sube tu rama al repositorio remoto.
- Abre un Pull Request contra `main`.
- En la descripción del PR incluye qué implementaste, qué quedó pendiente,
  y cómo levantar el proyecto.

## Qué se evaluará

- Que el CRUD funcione de extremo a extremo (interfaz ↔ API Routes ↔ SQLite).
- Organización del código (separación entre lógica de datos, API routes y
  componentes de UI).
- Manejo de estado en React (hooks, o una librería como Zustand si la
  prefieres).
- Manejo de errores y validaciones básicas.
- Calidad de la implementación de los filtros.
- Uso de Git: ramas, commits descriptivos, calidad del PR.
- Capacidad de explicar tus decisiones técnicas.

## Entrega

Al finalizar el tiempo, asegúrate de que el Pull Request esté abierto contra
`main` y deja el proyecto corriendo localmente (`npm run dev`). Comenta qué
quedó pendiente o qué harías diferente con más tiempo.
