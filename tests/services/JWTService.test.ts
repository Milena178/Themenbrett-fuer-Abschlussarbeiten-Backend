import { ProfResource } from "../../src/Resources"
import { createProf } from "../../src/services/ProfService";
import { verifyPasswordAndCreateJWT } from "../../src/services/JWTService";
import { verify } from "jsonwebtoken";

let max: ProfResource;
let julia: ProfResource;

beforeEach(async () => {
    max = await createProf({
        name: "Max Mustermann",
        titel: "Dr.",
        campusID: "mamu3784",
        admin: false,
        password: "dwD23n"
    })

    julia = await createProf({
        name: "Julia Mustermann",
        titel: "Dr.",
        campusID: "jumu3736",
        admin: true,
        password: "fnweusi25"
    })

    process.env.JWT_SECRET = "secret";
    process.env.TTL = "300";

})

test("JWT erstellen für u", async () => {
    const profJWT = await verifyPasswordAndCreateJWT("mamu3784", "dwD23n");
    expect(profJWT).toBeDefined();

    if(profJWT){
        const payload: any = verify(profJWT, process.env.JWT_SECRET!);
        expect(payload.sub).toBe(max.id);
        expect(payload.role).toBe("u");
        expect(payload.exp).toBeDefined();
    }
})

test("JWT erstellen für a", async () => {
    const profJWT = await verifyPasswordAndCreateJWT("jumu3736", "fnweusi25");
    expect(profJWT).toBeDefined();

    if(profJWT){
        const payload: any = verify(profJWT, process.env.JWT_SECRET!);
        expect(payload.sub).toBe(julia.id);
        expect(payload.role).toBe("a");
        expect(payload.exp).toBeDefined();
    }
})


test("falsches Paswort", async () => {
    const profJWT = await verifyPasswordAndCreateJWT("jumu3736", "falsch");
    expect(profJWT).toBeUndefined();
})

test("falsches campusID", async () => {
    const profJWT = await verifyPasswordAndCreateJWT("falsch", "fnweusi25");
    expect(profJWT).toBeUndefined();
})

test("fehlendes JWT_SECRET", async () => {
    delete process.env.JWT_SECRET;
    await expect(verifyPasswordAndCreateJWT("jumu3736", "fnweusi25"))
    .rejects.toThrow();
})

test("fehlendes JWT_TTL", async () => {
    process.env.JWT_SECRET = "secret"
    process.env.JWT_TTL = "-300"
    await expect(verifyPasswordAndCreateJWT("jumu3736", "fnweusi25"))
    .rejects.toThrow();
})