import express from "express";
import dotenv from "dotenv";


dotenv.config();

const app = express();

app.use(express.static("public"));
app.use(express.json());

app.listen(process.env.PORT, () => {
  console.log("Frontend corriendo en puerto:", process.env.PORT,  " usar  http://localhost:"+(process.env.PORT)+"/pago.html" );
});

