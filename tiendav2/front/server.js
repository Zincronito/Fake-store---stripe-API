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
 