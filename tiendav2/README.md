# Estructura del proyecto:

El proyecto tiene la siguiente estructura:
![Texto alternativo de la imagen](imgs/esquema.png)


# back

## variables de entorno

Archivo .env
```bash
STRIPE_SECRET_KEY=sk_test_51SW
STRIPE_PUBLIC_KEY=pk_test_51SW
PORT=4000
URL_API=http://localhost:4000/api/pagos/crear

```


## Archivo de paquetes

El archivo `package.json` contiene   contiene metadatos cruciales sobre el proyecto y su configuración operativa:
* Identificación del proyecto: Nombre, versión, descripción, autor y licencia.
* Scripts ejecutables: Comandos personalizados que puedes ejecutar con npm run <script-name> (ej. start, test, dev).
* Dependencias de producción (dependencies): Una lista de los paquetes y módulos de los que depende tu aplicación para funcionar correctamente en un entorno de producción.
* Dependencias de desarrollo (devDependencies): Una lista de los paquetes necesarios solo durante el desarrollo y las pruebas (ej. herramientas de testing, linters, watchers como Nodemon).
* Punto de entrada (main): Especifica el archivo principal que se ejecutará cuando se inicie la aplicación (ej. server.js).
* Tipo de módulo (type): Define si el proyecto utiliza módulos CommonJS (por defecto) o módulos ES6 ("type": "module").


El siguiente archivo `package.json`:

```json
{
    "name": "api-pagos",
    "version": "1.0.0",
    "main": "server.js",
    "type": "module",
    "scripts": {
        "start": "node server.js",
        "dev": "nodemon server.js"
    },
    "dependencies": {
        "cors": "^2.8.5",
        "dotenv": "^16.0.3",
        "express": "^4.18.2",
        "stripe": "^12.0.0"
    },
    "devDependencies": {
        "nodemon": "^3.1.11"
    }
}
```

Se describe a continuación:

* `scripts`: Particularmente contiene el comando para iniciar la aplicación en desarrollo (`npm run dev`)que Utiliza Nodemon para reiniciar automáticamente el servidor cuando se detectan cambios en los archivos. 
Así mismo tiene el comando para iniciar la aplicación en producción **npm start**, que puede ser llamado usando `npm run dev`.

* `dependencies`: contiene los paquetes esenciales para que la API funcione. 
    * `"cors": "^2.8.5"`: Middleware para habilitar el Intercambio de Recursos de Origen Cruzado (CORS), permitiendo peticiones desde diferentes dominios.
    * `"dotenv": "^16.0.3"`	Carga variables de entorno desde un archivo .env en process.env.
    * `"express": "^4.18.2"`	El framework web utilizado para crear el servidor y manejar rutas HTTP.
    * `"stripe": "^12.0.0"`	La biblioteca oficial de Node.js para interactuar con la API de pagos de Stripe..

* `devDependencies`: contiene las dependencias usadas únicamente durante desarrollo.
  * `"nodemon": "^3.1.11"`	Herramienta que supervisa los archivos fuente y reinicia automáticamente el servidor de Node cuando cambia algún archivo.

# server.js

El código del servidor proporcionado define una aplicación **Express** con dos endpoints principales para el procesamiento de pagos utilizando Stripe. 

El endpoint `GET /config` proporciona claves públicas (`stripePublicKey`, `apiUrl`) desde variables de entorno para la configuración en el lado del cliente, mientras que el endpoint `POST /api/pagos/crear` crea un PaymentIntent de Stripe basado en el cuerpo de la solicitud (monto, moneda, descripcion) y devuelve el `clientSecret` y el `idTransaccion`. 

La aplicación se ejecuta en un puerto especificado en las variables de entorno. 

```javascript
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Stripe from "stripe";

dotenv.config();

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

app.get("/config", (req, res) => {
  res.json({
    stripePublicKey: process.env.STRIPE_PUBLIC_KEY,
    apiUrl: process.env.URL_API
  });
});


// Endpoint para crear un Payment Intent
app.post("/api/pagos/crear", async (req, res) => {
  try {
    const { monto, moneda, descripcion } = req.body;

    if (!monto) {
      return res.status(400).json({ error: "Monto requerido" });
    }

    // Crear Payment Intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: monto,
      currency: moneda || "mxn",
      description: descripcion || "Pago tienda",
      automatic_payment_methods: {
        enabled: true,
      }
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      idTransaccion: paymentIntent.id
    });

  } catch (error) {
    console.log("Error Stripe:", error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(process.env.PORT, () => {
  console.log("API de pagos corriendo en puerto", process.env.PORT);
});

```
# Front



## Version 0.1 de server.js

```javascript
import express from "express";
import dotenv from "dotenv";


dotenv.config();

const app = express();

app.use(express.static("public"));
app.use(express.json());

app.listen(process.env.PORT, () => {
  console.log("Frontend corriendo en puerto:", process.env.PORT,  " usar  http://localhost:"+(process.env.PORT)+"/pago.html" );
});
```

## .env

```bash
PORT=3000
STRIPE_PUBLIC_KEY=pk_test_51S
URL_API=http://localhost:4000/api/pagos/crear

```

## package.json

```json
{
    "name": "frontend-pagos",
    "version": "1.0.0",
    "main": "server.js",
    "type": "module",
    "dependencies": {
        "dotenv": "^16.0.3",
        "express": "^4.18.2",
        "fs": "^0.0.1-security",
        "https": "^1.0.0"
    },
    "scripts": {
        "start": "node server.js",
        "dev": "nodemon server.js"
    },
    "devDependencies": {
        "nodemon": "^3.1.11"
    }
}



```


## Version 02 de server

```javascript
import express from "express";
import dotenv from "dotenv";
import fs from "fs";
import https from "https";


dotenv.config();

const app = express();

app.use(express.static("public"));
app.use(express.json());

// app.listen(process.env.PORT, () => {
//   console.log("Frontend corriendo en puerto:", process.env.PORT,  " usar  http://localhost:"+(process.env.PORT)+"/pago.html" );
// });

https.createServer(
  {
    key: fs.readFileSync("./localhost-key.pem"),
    cert: fs.readFileSync("./localhost.pem")
  },
  app
).listen(3000, () => console.log("Servidor HTTPS en https://localhost:3000"));

```


## Carpeta public

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pago con Stripe</title>
  <script src="https://js.stripe.com/v3/"></script>
</head>

<body style="background:#111; color:white; font-family:sans-serif; padding:40px;">
  <h2>Pago en Stripe</h2>

  <button id="btnPagar">Pagar $200 MXN</button>

  <div id="card-element" style="margin-top:20px;"></div>
  <div id="mensaje" style="margin-top:20px;"></div>

  <!-- Script con type="module" para permitir await -->
  <script type="module">

    //  Cargar configuración desde el backend (clave pública + URL API)
    async function cargarConfig() {
      const conf = await fetch("http://localhost:4000/config").then(r => r.json());
      window.STRIPE_PUBLIC_KEY = conf.stripePublicKey;
      window.API_URL = conf.apiUrl;
      console.log("Config cargada:", conf);
    }

    // Esperamos que se cargue antes de continuar
    await cargarConfig();

    // >>> Inicializar Stripe con la clave pública cargada dinámicamente
    const stripe = Stripe(window.STRIPE_PUBLIC_KEY);

    let card = null;

    async function iniciarStripe() {
      const elements = stripe.elements();
      card = elements.create("card");
      card.mount("#card-element");
    }

    // Montar card-element (elemento creado en un div)
    await iniciarStripe();

    // clic en botón de pago
    document.getElementById("btnPagar").addEventListener("click", async () => {
      document.getElementById("mensaje").innerHTML = "Procesando...";

      // Crear PaymentIntent desde el backend (llamando a la API)
      const res = await fetch(window.API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          monto: 20000,      // $200 MXN
          moneda: "mxn",
          descripcion: "Compra en tienda"
        })
      });

      const data = await res.json();
      const clientSecret = data.clientSecret;

      // Confirmar pago en Stripe
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: card
        }
      });

      // Validar resultado
      if (result.error) {
        document.getElementById("mensaje").innerHTML =
          "Error en el pago: " + result.error.message;
      } else if (result.paymentIntent.status === "succeeded") {
        document.getElementById("mensaje").innerHTML =
          "Pago exitoso<br>ID: " + result.paymentIntent.id;
      }
    });

  </script>
</body>
</html>

```

# Cargar fake store api

![Texto alternativo de la imagen](imgs/seleccion.png)

![Texto alternativo de la imagen](imgs/pago.png)




# Hacer certificados para el localhost

### Crear un servidor HTTPS con certificados:

```bash
mkcert localhost
```

Si hay error en la instalación:
```bash
mkcert localhost
Command 'mkcert' not found, but can be installed with:
sudo apt install mkcert
```


### Habrá que instalarlo:

```bash
sudo apt install mkcert
```


## Al crear el localhost:

```bash
 mkcert localhost
Created a new local CA 💥
Note: the local CA is not installed in the system trust store.
Note: the local CA is not installed in the Firefox and/or Chrome/Chromium trust store.
Run "mkcert -install" for certificates to be trusted automatically ⚠️

Created a new certificate valid for the following names 📜
 - "localhost"

The certificate is at "./localhost.pem" and the key at "./localhost-key.pem" ✅

It will expire on 27 February 2028 🗓
```

### Al intentar instalar 
```bash
 mkcert -install
The local CA is now installed in the system trust store! ⚡️
Warning: "certutil" is not available, so the CA can't be automatically installed in Firefox and/or Chrome/Chromium! ⚠️
Install "certutil" with "apt install libnss3-tools" and re-run "mkcert -install" 👈
```

Indica que se debe instalar una dependencia: `apt install libnss3-tools`


### Instalación final:

```bash
mkcert -install
The local CA is already installed in the system trust store! 👍
The local CA is now installed in the Firefox and/or Chrome/Chromium trust store (requires browser restart)! 🦊
```