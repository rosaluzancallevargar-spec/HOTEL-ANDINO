# Hotel Andino — Sistema de reservas

Proyecto web estático organizado para subir a un repositorio GitHub y publicar con GitHub Pages.

## Estructura

```text
hotel-andino/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── .gitignore
└── README.md
```

## Ejecutar en tu computadora

1. Descarga y descomprime el proyecto.
2. Abre la carpeta `hotel-andino-repositorio` en Visual Studio Code.
3. Abre `index.html` en un navegador. También puedes usar la extensión **Live Server** de VS Code y elegir **Open with Live Server**.
4. Se requiere conexión a Internet para cargar la librería QRCode.js desde cdnjs y generar los códigos QR.

## Publicar en GitHub

1. Crea un repositorio en GitHub.
2. Sube todos los archivos y carpetas manteniendo la estructura indicada.
3. En el repositorio, entra a **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Elige la rama `main` y la carpeta `/ (root)`, guarda y espera la publicación.
6. Abre la URL que GitHub Pages muestre. El archivo de inicio debe permanecer como `index.html` en la raíz.

## Importante sobre los datos y pagos

- Esta versión guarda las reservas en `localStorage` del navegador. Por eso los registros quedan en el mismo navegador y dispositivo; no se sincronizan entre diferentes usuarios o dispositivos y pueden perderse si se borran los datos del navegador.
- No incluye una base de datos en servidor ni un backend. Para que todos los usuarios vean las mismas reservas, se necesita conectar un backend y una base de datos (por ejemplo, Supabase o Firebase).
- La pantalla de Yape y el QR de reserva son parte de la interfaz. El sitio no verifica automáticamente una transferencia bancaria ni confirma un pago real.
- Los precios y reglas de reserva existentes se mantienen en el código original.

## Archivos principales

- `index.html`: estructura de la página.
- `css/styles.css`: estilos y diseño.
- `js/app.js`: lógica de reservas, cálculo, QR, check-in y panel administrativo.
