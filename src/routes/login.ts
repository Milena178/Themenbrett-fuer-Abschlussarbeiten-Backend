import express from "express";
import { body, matchedData, validationResult } from "express-validator";
import { JwtPayload, sign, verify } from "jsonwebtoken";
import { login } from "../services/AuthenticationService";
import cookieParser from "cookie-parser";

export const loginRouter = express.Router();

// hier ohne Fehlerbehandlung für die Demo
const COOKIE_NAME = process.env.COOKIE_NAME!;
const SECRET = process.env.JWT_SECRET!;
const TTL = parseInt(process.env.JWT_TTL!);

loginRouter.post("/",
    body("campusID").isString().isLength({ max: 100 }),
    body("password").isString().isLength({ min: 3, max: 100 }),
    async (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ errors: errors.array() });
            return;
        }

        const { campusID, password } = matchedData(req) as { campusID: string, password: string };

        const loginResult = await login(campusID, password);
        if (!loginResult) {
            res.status(401).send("Login failed");
            return;
        }

        const jwtString = sign(
            { // Payload
                sub: loginResult.id,
                role: loginResult.role
            },
            SECRET,
            { // SignOptions
                expiresIn: TTL, // numeric, i.e. seconds
                algorithm: "HS256"
            }
        );

        res.cookie(COOKIE_NAME, jwtString, {
            httpOnly: true,
            expires: new Date(Date.now() + TTL * 1000), // in ms
            secure: true,
            sameSite: "none"
        });

        res.sendStatus(201);
    })
loginRouter.get("/",
    async (req, res, next) => {
        const token = req.cookies[COOKIE_NAME];
        if (!token) {
            res.json(false);
            return;
        }

        try {
            const payload = verify(token, SECRET) as JwtPayload;
            if (!payload.sub || !payload.role || !payload.exp) {
                throw new Error("invalid");
            }

            res.json({
                id: payload.sub,
                role: payload.role,
                exp: payload.exp
            });

        } catch {
            res.clearCookie(COOKIE_NAME, {
                httpOnly: true,
                secure: true,
                sameSite: "none"
            });
            res.json(false);
        }
    });

loginRouter.delete("/", (req, res) => {
    res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: true,
        sameSite: "none"
    })
    res.sendStatus(200);
})