import express from 'express';
import { profRouter } from './routes/prof';
import { gebietRouter } from './routes/gebiet';
import { themaRouter } from './routes/thema';
import cookieParser from 'cookie-parser';
import { loginRouter } from './routes/login';
import { configureCORS } from './configCORS';

const app = express();

// Middleware:

configureCORS(app);
// Wozu wird diese Middleware benötigt?
app.use(express.json())
app.use(cookieParser())

// Routes
// Registrieren Sie hier die Router!
app.use("/api/prof", profRouter); //anmeldung prof router
app.use("/api/gebiet", gebietRouter); //anmeldung gebiet router
app.use("/api/thema", themaRouter); //anmeldung thema router
app.use("/api/login", loginRouter); //anmeldung login router


export default app;