# Servicio de Redirección de URLs

Este proyecto es un microservicio diseñado para gestionar la redirección de URLs cortas a sus URLs originales de forma eficiente y escalable. Utiliza una arquitectura orientada a la nube (Serverless) con AWS y sigue los principios de **Clean Architecture** (Arquitectura Hexagonal).

## 🚀 Características

- **Redirección HTTP 302:** Redirecciona automáticamente a los usuarios basándose en un código corto.
- **Registro de Clics:** Contabiliza cada redirección exitosa en una tabla de estadísticas.
- **Modo de Validación:** Permite verificar si un código existe sin activar el contador de clics mediante el parámetro `?validate=true`.
- **Arquitectura Limpia:** Separación clara entre la lógica de negocio, los modelos de dominio y los adaptadores de infraestructura.
- **Infraestructura como Código (IaC):** Despliegue automatizado mediante Terraform.

## 🛠️ Tecnologías

- **Lenguaje:** TypeScript / Node.js (v20.x)
- **Cloud Provider:** AWS (Lambda, API Gateway, DynamoDB)
- **Herramienta de Construcción:** esbuild (para un empaquetado ultra rápido)
- **IaC:** Terraform
- **Gestor de Paquetes:** npm

## 🏗️ Estructura del Proyecto

```text
src/
├── domain/            # Reglas de negocio y definiciones de modelos/interfaces
│   └── models/
├── application/       # Casos de uso (Lógica de aplicación)
│   └── useCases/
└── infrastructure/    # Implementaciones técnicas y adaptadores
    ├── adapters/      # Implementaciones de repositorios (DynamoDB)
    └── entryPoints/   # Puntos de entrada (Lambda Handlers)
```

## 📋 Requisitos Previos

- [Node.js v20.x](https://nodejs.org/) o superior.
- [Terraform](https://www.terraform.io/) instalado.
- Cuenta de AWS configurada con credenciales locales.
- Tablas de DynamoDB creadas (`UrlsTable` y `ClicksTable`).

## ⚙️ Instalación

1. Clona el repositorio.
2. Instala las dependencias:
   ```bash
   npm install
   ```

## 🚀 Despliegue

El proceso de despliegue consta de dos pasos: compilar el código y aplicar la infraestructura.

1. **Compilar y empaquetar:**
   ```bash
   npm run deploy
   ```
   Esto generará una carpeta `dist/` y un archivo `deploy.zip`.

2. **Aplicar infraestructura con Terraform:**
   ```bash
   terraform init
   terraform apply
   ```

## 📖 Uso de la API

Una vez desplegado, Terraform devolverá un `api_endpoint`.

### 1. Redirección Directa
Accede a la URL base seguida del código corto:
- **Método:** `GET`
- **URL:** `https://{id-api}.execute-api.{region}.amazonaws.com/{codigo}`
- **Respuesta:** Redirección HTTP 302 a la URL larga original.

### 2. Validación de Código (Sin registro de clic)
Añade el parámetro `validate=true` a la consulta:
- **Método:** `GET`
- **URL:** `https://{id-api}.execute-api.{region}.amazonaws.com/{codigo}?validate=true`
- **Respuesta:** `200 OK` si existe, `404 Not Found` si no existe.

## 📜 Scripts Disponibles

- `npm run build`: Compila y empaqueta el código TypeScript usando esbuild.
- `npm run zip`: Crea el archivo `deploy.zip` necesario para AWS Lambda.
- `npm run deploy`: Ejecuta `build` y `zip` secuencialmente.

## 📄 Licencia

Este proyecto está bajo la licencia ISC.
