# Tienda de clase · Proyecto Final

Aplicación de e-commerce simple hecha con **React + Vite + React Router**, **Firebase Authentication** y **Firebase Firestore** como backend. Cumple con los requisitos de la consigna: frontend, backend, despliegue en la nube y repositorio en GitHub.

## Funcionalidades

- Catálogo de productos con filtro por categoría (lectura desde Firestore).
- Detalle de producto por ruta `/productos/:id`, con selector de cantidad.
- **Registro e inicio de sesión** con email y contraseña (Firebase Auth).
- **Carrito por usuario** guardado en Firestore (`carts/{uid}`), con cantidades y total.
- Rutas protegidas: `/carrito` y `/pedido` requieren sesión iniciada.
- Formulario de pedido validado que **escribe** un documento en la colección `orders` de Firestore.
- Perfil del usuario en la colección `users` de Firestore.
- Directorio del equipo cargado con `fetch` desde `/data/equipo.json`.
- Modo demostración parcial: si no hay credenciales de Firebase, el catálogo usa productos locales. El registro, el carrito y los pedidos **requieren** Firebase.

## Requisitos previos

- Node.js 20 o superior.
- Un proyecto de Firebase con **Firestore** y **Authentication** habilitados.

## Puesta en marcha

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Crear el archivo de entorno a partir de la plantilla:

   ```bash
   cp .env.example .env
   ```

   Completar las variables con los datos de la app web de Firebase (Configuración del proyecto → Tus apps → Configuración del SDK).

3. En la consola de Firebase, habilitar el proveedor de acceso:

   - **Authentication → Sign-in method → Email/Password → Habilitar.**

4. Crear la base de datos de Firestore y cargar el catálogo:

   - Crear la base en modo producción o prueba.
   - Importar `public/data/products.json` en la colección `products` (una colección con un documento por producto).

5. Publicar las reglas de seguridad. La opción más rápida es desde la consola:

   **Firestore Database → Rules → pegar el contenido de `firestore.rules` → Publish.**

   También se puede hacer por CLI (requiere `firebase login`):

   ```bash
   firebase deploy --only firestore:rules
   ```

   Las reglas están en `firestore.rules`: catálogo público de solo lectura, perfiles y carritos privados por usuario, y pedidos asociados al usuario que los crea. `firebase.json` y `.firebaserc` ya dejan configurado el proyecto `proyecto-final-dsw`.

6. Levantar el entorno de desarrollo:

   ```bash
   npm run dev
   ```

### Scripts disponibles

| Comando           | Descripción                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Servidor de desarrollo con Vite      |
| `npm run build`   | Build de producción en `dist/`       |
| `npm run preview` | Previsualizar el build de producción |
| `npm run lint`    | Ejecutar oxlint                      |

## Variables de entorno

Se usa el prefijo `VITE_` porque Vite expone estas variables al frontend. Son configuración pública del cliente: **nunca** guardes contraseñas, claves privadas ni secretos en ellas.

| Variable                             | Descripción                          |
| ------------------------------------ | ------------------------------------ |
| `VITE_FIREBASE_API_KEY`              | API key de la app web                |
| `VITE_FIREBASE_AUTH_DOMAIN`          | Dominio de autenticación             |
| `VITE_FIREBASE_PROJECT_ID`           | ID del proyecto de Firebase          |
| `VITE_FIREBASE_STORAGE_BUCKET`       | Bucket de Storage                    |
| `VITE_FIREBASE_MESSAGING_SENDER_ID`  | Sender ID de mensajería              |
| `VITE_FIREBASE_APP_ID`               | ID de la app web                     |

Si faltan `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID` o `VITE_FIREBASE_APP_ID`, la app funciona en **modo demostración**: el catálogo sale de `src/data/products.js`, pero el login, el carrito y los pedidos no están disponibles.

## Estructura

```text
src/
├── App.jsx                         # rutas y layout general
├── App.css                         # estilos generales
├── main.jsx                        # BrowserRouter + AuthProvider + CartProvider
├── data/products.js                # productos semilla y formateo de precios
├── lib/firebase.js                 # inicialización de Firebase (Auth + Firestore)
├── services/
│   ├── auth.js                     # registro, login, logout y sesión
│   ├── products.js                 # getProductos / getProductoPorId
│   ├── cart.js                     # cargarCarrito / guardarCarrito
│   └── orders.js                   # crearPedido
├── context/
│   ├── AuthProvider.jsx            # estado de sesión
│   ├── CartProvider.jsx            # carrito sincronizado con Firestore
│   └── useAuth.js / useCart.js     # hooks de acceso
└── components/
    ├── Header/  Nav/  Footer/
    ├── Auth/                       # AuthPage, AuthForm, ProtectedRoute
    ├── Directorio/  TarjetaContacto/
    ├── Item/  ItemList/  ItemListContainer/
    ├── ItemDetail/  ItemDetailContainer/
    ├── Cart/                       # CartView, CartList, CartItem, CartSummary
    └── Form/                       # FormContainer, FormUI, validateForm
public/
├── data/products.json              # semilla para Firestore
├── data/equipo.json                # datos del directorio
└── favicon.svg
firestore.rules                     # reglas de acceso
.env.example                        # plantilla de credenciales
```

## Rutas

| Ruta              | Componente            | Acceso          |
| ----------------- | --------------------- | --------------- |
| `/`               | Catálogo              | Público         |
| `/productos`      | Catálogo              | Público         |
| `/productos/:id`  | Detalle de producto   | Público         |
| `/login`          | Registro / login      | Público         |
| `/carrito`        | Carrito               | Requiere sesión |
| `/pedido`         | Formulario de pedido  | Requiere sesión |

## Colecciones de Firestore

| Colección  | Contenido                                                        |
| ---------- | ---------------------------------------------------------------- |
| `products` | Catálogo de productos (lectura pública).                         |
| `users`    | Perfil del usuario: nombre, apellido, email y fecha de creación. |
| `carts`    | Carrito de cada usuario, con ID igual al UID.                    |
| `orders`   | Pedidos, con `propietarioUid`, cliente, items, total y estado.   |

## Despliegue en Vercel

1. Importar el repositorio en Vercel.
2. Configurar las variables `VITE_FIREBASE_*` en **Settings → Environment Variables**.
3. Verificar que la API key esté completa (empieza con `AIza...`).
4. Desplegar. `vercel.json` redirige las rutas de la SPA a `index.html`.

## Equipo

- Mariano Cirillo
- Diego Pozo
- Teresa Aguayo

Repositorio: [github.com/MarianoJAC/Proyecto_Final_DSW](https://github.com/MarianoJAC/Proyecto_Final_DSW)

Frontend desplegado: [proyectofinaldsw.vercel.app](https://proyectofinaldsw.vercel.app/)

Backend: Firebase Firestore (proyecto `proyecto-final-dsw`)
