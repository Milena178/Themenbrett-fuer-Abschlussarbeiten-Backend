import { JwtPayload, sign, verify } from "jsonwebtoken";
import { login } from "./AuthenticationService";

export async function verifyPasswordAndCreateJWT(campusID: string, password: string): Promise<string | undefined> {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET not found");
    }

    const ttlString = process.env.JWT_TTL;
    if (!ttlString) {
        throw new Error("JWT_TTL not found");
    }

    const ttl = Number(ttlString);
    if (Number.isNaN(ttl) || ttl <= 0) {
        throw new Error("JWT_TTL can not be negativ");
    }

    const prof = await login(campusID, password);
    if (!prof) {
        return undefined;
    }

    const payload: JwtPayload = {
        sub: prof.id,
        role: prof.role
    }

    const jwtString = sign(
        payload,
        secret,
        {
            expiresIn: ttl,
            algorithm: "HS256"
        });
        
        return jwtString;
}

export function verifyJWT(jwtString: string | undefined): LoginResource {
    throw new Error("Function verifyJWT not implemented");
}
