import express from 'express';
import { profRouter } from './routes/prof';
import { gebietRouter } from './routes/gebiet';
import { themaRouter } from './routes/thema';

const app = express();

// Middleware:

// Wozu wird diese Middleware benötigt?
app.use(express.json())


// Routes
// Registrieren Sie hier die Router!
app.use("/api/prof", profRouter); //anmeldung prof router
app.use("/api/gebiet", gebietRouter); //anmeldung gebiet router
app.use("/api/thema", themaRouter); //anmeldung thema router


export default app;