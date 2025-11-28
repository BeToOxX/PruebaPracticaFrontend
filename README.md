# Prueba Práctica - Frontend (Angular 19)

Aplicación web desarrollada con **Angular 19** y **Angular Material** para la gestión de maestros y sus credenciales educativas, con autenticación OAuth 2.0 mediante **Keycloak**.

##  Descripción

Este frontend proporciona:
- Pantalla de login segura con autenticación Keycloak
- Dashboard de maestros con CRUD completo
- Gestión de credenciales educativas por maestro
- Búsqueda, filtrado y ordenamiento en tiempo real
- Paginación personalizada
- Validaciones en tiempo real
- Mensajes de éxito/error con SnackBar
- Interfaz responsive y moderna con Material Design

---

## 🔧 Requisitos Previos

- **Node.js 18+** instalado
- **npm 9+** o **yarn**
- **Angular CLI 19+**
- Backend corriendo en `http://localhost:8081`
- Keycloak corriendo en `http://localhost:8080`

---

##  Instalación

### 1. Clonar el repositorio
```bash
git clone <tu-repositorio-frontend>
cd prueba-practica-frontend
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Verificar configuración
La URL base del backend está configurada en `src/app/services/api.service.ts`:
```typescript
private apiUrl = 'http://localhost:8081/api';
```

Si necesitas cambiarla, edita esta línea en `api.service.ts`.

---

##  Ejecución

### Desarrollo
```bash
ng serve
```

Acceder a: **http://localhost:4200**

### Producción
```bash
ng build --configuration production
```

Los archivos compilados estarán en `dist/` listos para desplegar.

---

##  Estructura del Proyecto

```
prueba-practica-frontend/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── detail-dialog/
│   │   │   │   ├── detail-dialog.component.html
│   │   │   │   ├── detail-dialog.component.scss
│   │   │   │   └── detail-dialog.component.ts
│   │   │   ├── login/
│   │   │   │   ├── login.component.html
│   │   │   │   ├── login.component.scss
│   │   │   │   └── login.component.ts
│   │   │   ├── maestro-form/
│   │   │   │   ├── maestro-form.component.html
│   │   │   │   ├── maestro-form.component.scss
│   │   │   │   ├── maestro-form.component.spec.ts
│   │   │   │   └── maestro-form.component.ts
│   │   │   ├── maestro-list/
│   │   │   │   ├── maestro-list.component.html
│   │   │   │   ├── maestro-list.component.scss
│   │   │   │   ├── maestro-list.component.spec.ts
│   │   │   │   └── maestro-list.component.ts
│   │   │   └── navbar/
│   │   │       ├── navbar.component.html
│   │   │       ├── navbar.component.scss
│   │   │       ├── navbar.component.spec.ts
│   │   │       └── navbar.component.ts
│   │   ├── guards/
│   │   │   ├── auth.guard.spec.ts
│   │   │   └── auth.guard.ts
│   │   ├── interceptors/
│   │   │   ├── auth.interceptor.spec.ts
│   │   │   └── auth.interceptor.ts
│   │   ├── models/
│   │   │   ├── detalle.model.ts
│   │   │   └── maestro.model.ts
│   │   ├── services/
│   │   │   ├── api.service.ts
│   │   │   ├── auth.service.ts
│   │   │   └── maestro.service.ts
│   │   ├── app.component.html
│   │   ├── app.component.scss
│   │   ├── app.component.spec.ts
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── assets/
│   │   └── .gitkeep
│   ├── index.html
│   ├── main.ts
│   └── styles.scss
├── .angular/
│   └── cache/                    
├── .editorconfig
├── .gitignore
├── angular.json
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.spec.json

```

---

##  Autenticación

### Flow de Login

1. Usuario accede a `http://localhost:4200`
2. Si no hay token, se redirige a `/login`
3. Usuario ingresa credenciales (ej: user / 12345)
4. Frontend hace `POST /api/auth/login` al backend
5. Backend solicita token a Keycloak
6. Token se guarda en `localStorage`
7. Se redirige a `/maestros`
8. Cada petición incluye el token en header `Authorization: Bearer <token>`

### Logout

- Click en botón "Cerrar Sesión" en navbar
- Token se elimina de localStorage
- Se redirige a `/login`

### Token en localStorage

```javascript
// Ver token en consola del navegador
localStorage.getItem('token')

// Eliminar token (logout)
localStorage.removeItem('token')
```

---

##  Componentes Principales

### Login Component
- Formulario de autenticación
- Validación de campos
- Manejo de errores
- Redirección automática si ya está autenticado

### Navbar Component
- Título de la aplicación
- Nombre del usuario autenticado
- Botón de logout

### Maestro List Component
- Tabla con lista de maestros
- Búsqueda en tiempo real
- Ordenamiento por columnas
- Paginación personalizada (Primero, Anterior, Siguiente, Último)
- Botones de acciones (Ver, Editar, Eliminar)

### Maestro Form Component
- Formulario para crear/editar maestros
- Validaciones en tiempo real
- Gestión de credenciales educativas (tabla)
- Botones de agregar/editar/eliminar detalles
- Confirmación antes de eliminar

---

##  Funcionalidades

#### Listar maestros con paginación
```http
GET /api/maestros?page=0&size=5
Authorization: Bearer <token>

Response (200):
{
  {
    "content": [
        {
            "id": 1,
            "nit": "1234567891",
            "name": "Maria Becerras",
            "address": "Salama",
            "phoneNumber": "88339921",
            "detalles": [
                {
                    "id": 13,
                    "type": "GED",
                    "organization": "CyD",
                    "acquiredCredential": "Bachillerato en Computacion",
                    "year": 2021
                }
            ]
        },
        {
            "id": 3,
            "nit": "2222222229",
            "name": "Oscar Lesa",
            "address": "guastatoya",
            "phoneNumber": "99338765",
            "detalles": [
                {
                    "id": 10,
                    "type": "CERT",
                    "organization": "INTECAP",
                    "acquiredCredential": "Operacion de Computadoras",
                    "year": 2019
                }
            ]
        },
        {
            "id": 4,
            "nit": "3333333338",
            "name": "Lucrecia Pancracia",
            "address": "Peten",
            "phoneNumber": "46373821",
            "detalles": [
                {
                    "id": 11,
                    "type": "BACHELORS",
                    "organization": "Mariano Galvez",
                    "acquiredCredential": "Ciencias Sociales",
                    "year": 2020
                }
            ]
        },
        {
            "id": 5,
            "nit": "4444444447",
            "name": "Silvia Hernandez",
            "address": "Guatemala",
            "phoneNumber": "99221039",
            "detalles": [
                {
                    "id": 12,
                    "type": "GED",
                    "organization": "CyD",
                    "acquiredCredential": "Bachillerato en Medicina",
                    "year": 2019
                }
            ]
        },
        {
            "id": 6,
            "nit": "5555555556",
            "name": "Gustavo Meza",
            "address": "Quetzaltenango",
            "phoneNumber": "92813472",
            "detalles": [
                {
                    "id": 14,
                    "type": "MASTERS",
                    "organization": "Regional",
                    "acquiredCredential": "Master Ciencias Sociales",
                    "year": 2024
                }
            ]
        }
    ],
    "pageable": {
        "pageNumber": 0,
        "pageSize": 5,
        "sort": {
            "empty": false,
            "sorted": true,
            "unsorted": false
        },
        "offset": 0,
        "paged": true,
        "unpaged": false
    },
    "last": false,
    "totalPages": 2,
    "totalElements": 6,
    "first": true,
    "numberOfElements": 5,
    "size": 5,
    "number": 0,
    "sort": {
        "empty": false,
        "sorted": true,
        "unsorted": false
    },
    "empty": false
}
```

#### Crear maestro
```http
POST /api/maestros
Authorization: Bearer <token>
Content-Type: application/json

{
  "nit": "5544332217",
  "name": "Pedro Martínez",
  "address": "Calle 4 #101",
  "phoneNumber": "55456789",
  "detalles": [
    {
      "type": "CERTIFICAT",
      "organization": "AWS",
      "acquiredCredential": "AWS Certified Solutions Architect",
      "year": 2022
    }
  ]
}

Response (201): Maestro creado
```

#### Actualizar maestro
```http
PUT /api/maestros/update/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "nit": "5544332217",
  "name": "Carlos López García ACTUALIZADO",
  "address": "Calle Nueva #999",
  "phoneNumber": "55999999",
  "detalles": [
    {
      "type": "BACHELORS",
      "organization": "Universidad XYZ",
      "acquiredCredential": "Ingeniería en Sistemas",
      "year": 2020
    }
  ]
}

Response (200): Maestro actualizado
```

#### Eliminar maestro
```http
DELETE /api/maestros/1
Authorization: Bearer <token>

Response (204): Eliminado exitosamente
```

### Agregar Credenciales Educativas
- Dentro del formulario de maestro
- Tabla de credenciales con opciones editar/eliminar
- Validación de campos: tipo, organización, credencial, año

---

##  Validaciones Frontend

### NIT
- Exactamente 10 dígitos
- Validación módulo 11
- Readonly en modo edición/visualización

### Nombre
- Mínimo 3 caracteres, máximo 60
- Solo letras españolas (áéíóúñÑ) y espacios
- Mensajes de error personalizados

### Teléfono
- Exactamente 8 dígitos
- Solo números
- Validación con expresión regular

### Dirección
- Máximo 100 caracteres
- Opcional

---

##  Tecnologías Utilizadas

| Tecnología | Versión | Propósito |
|-----------|---------|----------|
| Angular | 19 | Framework principal |
| Angular Material | 19 | Componentes UI |
| TypeScript | 5.6+ | Lenguaje de programación |
| RxJS | 7.8+ | Programación reactiva |
| Node.js | 18+ | Runtime |
| npm | 9+ | Gestor de paquetes |

---

##  Dependencias principales

```json
{
  "@angular/core": "^19.0.0",
  "@angular/material": "^19.0.0",
  "@angular/forms": "^19.0.0",
  "@angular/common": "^19.0.0",
  "@angular/platform-browser": "^19.0.0",
  "keycloak-js": "^24.0.0"
}
```

---

##  Integración con Backend

### ApiService
Servicio ubicado en `src/app/services/api.service.ts`:
- URL base: `private apiUrl = 'http://localhost:8081/api'`
- Inyecta automáticamente el token JWT en todos los requests
- Maneja parámetros de query
- Serializa/deserializa JSON automáticamente
- Todos los métodos son genéricos (GET, POST, PUT, DELETE)

### Cambiar URL en Producción
Para cambiar la URL del backend en producción, edita `src/app/services/api.service.ts`:
```typescript
private apiUrl = 'https://tu-api-produccion.com/api'; 
```

### AuthInterceptor
Interceptor ubicado en `src/app/interceptors/auth.interceptor.ts`:
- Captura todas las peticiones HTTP
- Agrega el header `Authorization: Bearer <token>`
- Redirige a login si recibe error 401

---


##  Características de búsqueda

### Búsqueda en tiempo real
- Busca mientras escribes en el campo "Nombre"
- Debounce de 300ms para no sobrecargar el servidor
- Limpia resultados al vaciar el campo

### Ordenamiento
- Clickea en encabezado de columna para ordenar
- Soporta orden ascendente/descendente
- Campos ordenables: ID, NIT, Nombre

### Paginación personalizada
- Botones: Primero, Anterior, Siguiente, Último
- Mostrada como: "Página X de Y"
- Tamaño de página: 5 maestros

---

##  Seguridad

### Protección de rutas
- Guard `AuthGuard` protege rutas autenticadas
- Redirige a login si no hay token válido
- Comprueba token antes de mostrar componentes

### Almacenamiento del token
```typescript
// Token guardado en localStorage
localStorage.setItem('token', accessToken);
localStorage.getItem('token');
```

### Headers seguros
- Token enviado en header `Authorization`
- Content-Type: application/json
- CORS configurado correctamente



