import { JsonWebTokenError, JwtPayload, sign, verify } from "jsonwebtoken";
import { login } from "./AuthenticationService";
import { LoginResource } from "../Resources";

export async function verifyPasswordAndCreateJWT(campusID: string, password: string): Promise<string | undefined> {
    const secret = process.env.JWT_SECRET; //Token erzeugen 
    if (!secret) {
        throw new Error("JWT_SECRET not found");
    }

    const ttlString = process.env.JWT_TTL; //lebensdauer des tokens
    if (!ttlString) {
        throw new Error("JWT_TTL not found");
    }

    const ttl = Number(ttlString); 
    if (Number.isNaN(ttl) || ttl <= 0) {
        throw new Error("JWT_TTL can not be negativ");
    }

    const prof = await login(campusID, password); //login prüfen
    if (!prof) {
        return undefined;
    }

    const payload: JwtPayload = { //inhalt des tokens 
        sub: prof.id,
        role: prof.role
    }

    const jwtString = sign( //signieren
        payload,
        secret,
        {
            expiresIn: ttl,
            algorithm: "HS256"
        });

    return jwtString;
}

export function verifyJWT(jwtString: string | undefined): LoginResource { //verifizeren 
    if (!jwtString) {
        throw new JsonWebTokenError("JWT not found");
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET not found");
    }

    try {
        const payload = verify(jwtString, secret) as JwtPayload;

        if (!payload.sub || !payload.role || !payload.exp) {
            throw new JsonWebTokenError("invalid payload");
        }

        return {
            id: payload.sub,
            role: payload.role as "a" | "u",
            exp: payload.exp
        };
    } catch (err) {
        throw err;
    }
}
