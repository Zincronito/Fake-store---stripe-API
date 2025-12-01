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
