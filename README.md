# Osky Diseños — Aplicación Web SPA (React \+ Vite)

Aplicación web *Single Page Application* desarrollada en **React** y **Vite** para **Osky Diseños**, estudio enfocado en diseño web, identidad de marca (*branding*) y piezas gráficas para emprendedores y negocios. Integra **Firebase Authentication** y **Cloud Firestore** para la gestión dinámica de servicios, ofertas, cupones, reseñas, solicitudes y perfiles con control de roles, junto con un carrito persistente, presupuesto por WhatsApp y flujo de pago con **Mercado Pago**.

## Cambios y Mejoras en esta Entrega (Migración a React)

* **Migración a React \+ Vite:** Se transformó la maquetación estática original en una arquitectura modular por componentes reutilizables utilizando React y Vite para una velocidad de desarrollo y rendimiento óptimos.  
* **Sistema de Ruteo SPA (`react-router-dom`) y Resiliencia:**  
  * Navegación fluida y sin recargas entre las páginas principales (`/`, `/productos`, `/producto/:id`, `/resenas`, `/contacto`, `/carrito`, `/login`, `/registro`, `/perfil`, `/gestion`, `/solicitudes`, `/admin/cupones`, `/admin/ofertas` y `/resultado-pago`).  
  * Manejo de rutas inexistentes mediante `NotFoundPage.jsx` (`path="*"`), restauración automática del scroll al cambiar de ruta (`ScrollToTop.jsx`) y captura de errores de interfaz con `ErrorBoundary.jsx`.  
* **Estado Global con Context API (`CartContext` / `CartProvider` y `AuthContext` / `AuthProvider`):**  
  * Manejo unificado de ítems agregados, indicador numérico en tiempo real en el `CartWidget` y cálculo del monto total.  
  * Control de cantidades ($+$ y $-$) e incremento/decrecimiento individual dentro del carrito.  
  * Persistencia de datos mediante `localStorage`.  
  * Autenticación con Firebase Authentication, lectura de roles (`admin`) y protección de rutas mediante `ProtectedRoute`.  
* **Gestión en Firestore (CRUD, Ofertas, Cupones, Reseñas y Perfiles):**  
  * Alta, edición, búsqueda/filtrado y eliminación de servicios en `GestionPage` con modal de confirmación, indicadores de carga y manejo de errores.  
  * Administración de ofertas destacadas con cupos promocionales, cupones de descuento y guardado de presupuestos/solicitudes en la cuenta del usuario.  
  * Carga y actualización de foto de perfil local (procesada y optimizada en el navegador) y reseñas autorizadas con respaldo de iniciales.  
* **Búsqueda en Tiempo Real y Paginación en el Catálogo:**  
  * Filtrado instantáneo al escribir por nombre, categoría o descripción, junto con filtros adicionales y paginación/carga de resultados en el catálogo.  
* **Checkout Integrado con WhatsApp, Presupuestos y Mercado Pago:**  
  * Al presionar "Solicitar presupuesto por WhatsApp", se genera un mensaje estructurado con el desglose de productos, cantidades y precio total en ARS enviado directamente al número `+54 9 11 2323-0175`.  
  * Posibilidad de guardar el presupuesto en el historial o preparar y verificar el pago con Mercado Pago mediante `/api/crear-preferencia` y `/api/webhook-mercadopago`, vaciando el carrito al confirmarse la aprobación del pago en tiempo real (`onSnapshot`).  
* **Rediseño UI/UX, SEO y Accesibilidad:**  
  * Aplicación de `object-fit: contain` y contenedores adaptativos para previsualizar logos y piezas gráficas completas sin recortes.  
  * Uso de `styled-components`, grillas de `react-bootstrap` (`Container`, `Row`, `Col`), íconos de `react-icons`, metadatos Open Graph en `index.html` y títulos/descripciones dinámicas por ruta mediante el hook `usePageMeta`.  
  * Efectos de *zoom* suave en *hover* sobre las tarjetas de producto y soporte de navegación por teclado (`:focus-visible`, cierre con `Escape` en modales).  
  * Incorporación del componente `Footer` con información de la empresa y tarjetas del equipo de trabajo.

## Características Principales

* **Catálogo dinámico y filtrado en tiempo real:** Consulta de servicios desde Firestore, búsqueda instantánea (normalizando tildes y mayúsculas), filtro por categoría, disponibilidad y ordenamiento por nombre o precio.  
* **Ofertas destacadas y cupones:** Promociones con cupos limitados y validación de códigos de descuento.  
* **Carrito persistente y checkout dual:** Manejo de estado global con `CartContext` / `CartProvider` y `localStorage`, envío de resumen estructurado por WhatsApp, guardado de solicitudes en Firestore e integración con Mercado Pago (`/api/crear-preferencia` y `/api/webhook-mercadopago`).  
* **Autenticación y roles:** Inicio de sesión, registro, perfil y protección de rutas mediante `AuthContext` / `AuthProvider` y `ProtectedRoute`, diferenciando accesos para usuarios autenticados y rol `admin`.  
* **Panel de gestión (`GestionPage`):** Alta, edición, búsqueda/filtrado y eliminación de servicios en Firestore con modal de confirmación, indicadores de carga y manejo de errores.  
* **UI, SEO y accesibilidad:** Estilos con `styled-components` y hojas CSS en `src/css/`, grillas de `react-bootstrap`, íconos de `react-icons`, metadatos Open Graph y títulos/metadatos dinámicos por ruta con `usePageMeta`.

## Tecnologías y Librerías Utilizadas

* **Core:** React, Vite, React Router DOM  
* **Estilos e UI:** `styled-components`, `react-bootstrap`, `react-icons`, `react-toastify`, CSS (`styles.css` y hojas de vista en `src/css/`)  
* **SEO y Utilidades:** Hook personalizado `usePageMeta`, metadatos Open Graph (`index.html`), normalización de rutas e iniciales (`src/utils/formatters.js`)  
* **Backend / BaaS y Pagos:** Firebase Authentication, Cloud Firestore, Firebase Admin SDK (`server/firebaseAdmin.js`), funciones serverless en Vercel (`api/`), utilidades de cotización (`server/precios.js`, `src/utils/ofertas.js`) y Mercado Pago

## Instalación y Ejecución Local

1. **Clonar el repositorio:**

git clone <URL-DEL-REPOSITORIO>
cd osky-disenos

2. **Instalar dependencias:**

npm install

3. **Configurar variables de entorno:** Creá un archivo `.env` (o `.env.local`) en la raíz del proyecto a partir de `.env.example` con las variables públicas de Firebase (`VITE_FIREBASE_*`), variables de interfaz como `VITE_MP_SHOW_BUTTON` y las variables del lado del servidor (`FIREBASE_SERVICE_ACCOUNT_JSON`, `MP_ACCESS_TOKEN`, `MP_TEST_SELLER_ID`, `MP_WEBHOOK_SECRET`, `PUBLIC_SITE_URL`, `MP_CHECKOUT_ENABLED`, `MP_MODE`).

   > Nunca subas archivos `.env` ni credenciales privadas `.json` al repositorio.

4. **Ejecutar en modo desarrollo:**

npm run dev

   Esto inicia el servidor local de Vite (por ejemplo en `http://localhost:5173/`).

5. **Compilar para producción:**

npm run build

## Demo en Vivo y Rutas Principales

* **Producción (Vercel):** `https://osky-disenos.vercel.app`  
* **Rutas públicas:** `/`, `/productos`, `/producto/:id`, `/resenas`, `/contacto`, `/login`, `/registro` (y ruta comodín `*` hacia `NotFoundPage`)  
* **Rutas protegidas (`ProtectedRoute`):** `/carrito`, `/perfil`, `/solicitudes`, `/resultado-pago` y vistas administrativas como `/gestion`, `/admin/cupones` y `/admin/ofertas` (requieren rol `admin` en Firestore)

## Flujo de Pedidos, Presupuestos y Pagos

* **Presupuesto por WhatsApp:** Arma el detalle de los servicios elegidos y cantidades para enviarlo directamente al canal de consulta del estudio.  
* **Historial de solicitudes:** Permite guardar solicitudes/presupuestos asociados a la cuenta del usuario.  
* **Mercado Pago (entorno de pruebas / configuración):** Genera la preferencia desde `/api/crear-preferencia.js`, verifica notificaciones y firma en `/api/webhook-mercadopago.js` actualizando el estado en Firestore y descontando cupos/stock cuando corresponde, y refleja el estado en tiempo real en `/resultado-pago`.

## Variables de Entorno de Referencia (`.env.example`)

* **Cliente (`Vite`):** Claves públicas de Firebase (`VITE_FIREBASE_*`) y flags de interfaz como `VITE_MP_SHOW_BUTTON`.  
* **Servidor (`api/` y `server/`):** `FIREBASE_SERVICE_ACCOUNT_JSON`, `MP_ACCESS_TOKEN`, `MP_TEST_SELLER_ID`, `MP_WEBHOOK_SECRET`, `PUBLIC_SITE_URL`, `MP_CHECKOUT_ENABLED` y `MP_MODE`.

## Estructura del Proyecto

osky-disenos/
├── api/
│   ├── crear-preferencia.js
│   └── webhook-mercadopago.js
├── public/
│   ├── img/
│   ├── _redirects
│   ├── favicon.svg
│   └── icons.svg
├── server/
│   ├── firebaseAdmin.js
│   └── precios.js
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── AccionesCheckout.jsx
│   │   ├── BotonMercadoPago.jsx
│   │   ├── CartWidget.jsx
│   │   ├── CheckoutFinal.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── Footer.jsx
│   │   ├── FormularioProducto.jsx
│   │   ├── GuardarSolicitud.jsx
│   │   ├── Header.jsx
│   │   ├── Item.jsx
│   │   ├── ItemListContainer.jsx
│   │   ├── Layout.jsx
│   │   ├── NavBar.jsx
│   │   ├── OfertasDestacadas.jsx
│   │   ├── PortadaOsky.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── ResumenAdmin.jsx
│   │   ├── ScrollToTop.jsx
│   │   ├── SeoHead.jsx
│   │   └── TarjetaBeneficio.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   ├── AuthProvider.jsx
│   │   ├── CartContext.jsx
│   │   └── CartProvider.jsx
│   ├── css/
│   │   ├── CarritoPremium.css
│   │   ├── catalogo.css
│   │   ├── componentes.css
│   │   ├── GestionPage.css
│   │   ├── global.css
│   │   ├── HeaderPremium.css
│   │   ├── portada.css
│   │   ├── sistema-visual-osky.css
│   │   ├── styles.css
│   │   └── variables.css
│   ├── firebase/
│   │   └── config.js
│   ├── hooks/
│   │   └── usePageMeta.js
│   ├── pages/
│   │   ├── CarritoPage.jsx
│   │   ├── ContactoPage.jsx
│   │   ├── GestionCuponesPage.jsx
│   │   ├── GestionPage.jsx
│   │   ├── Home.jsx
│   │   ├── ItemDetail.jsx
│   │   ├── ItemListContainer.jsx
│   │   ├── LoginPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── OfertasAdminPage.jsx
│   │   ├── PerfilPage.jsx
│   │   ├── ProductosPage.jsx
│   │   ├── RegistroPage.jsx
│   │   ├── ResenasPage.jsx
│   │   ├── ResultadoPagoPage.jsx
│   │   └── SolicitudesPage.jsx
│   ├── utils/
│   │   ├── formatters.js
│   │   └── ofertas.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── vercel.json
└── vite.config.js

## Autoría

Proyecto desarrollado para **Oscar Segovia** como aplicación web SPA con React, Vite, Firebase y Mercado Pago.