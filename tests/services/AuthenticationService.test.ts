import { ProfResource } from "../../src/Resources"
import { createProf } from "../../src/services/ProfService";
import { login } from "../../src/services/AuthenticationService";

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
})

test("Login für keinen admin", async () => {
    const result = await login("mamu3784", "dwD23n");
    expect(result).not.toBe(false);

    if (result) {
        expect(result.role).toBe("u");
    }
})

test("Login für einen admin", async () => {
    const result = await login("jumu3736", "fnweusi25");
    expect(result).not.toBe(false);
    
    if (result) {
        expect(result.role).toBe("a");
    }
})

test("Falscher Login", async () => {
    const result = await login("saju2342", "dwD23n");
    expect(result).toBe(false);
})

test("Falsches Passwort", async () => {
    const result = await login("jumu3736", "sdavdjk234");
    expect(result).toBe(false);
})