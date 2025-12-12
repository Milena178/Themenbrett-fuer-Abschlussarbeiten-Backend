import app from "../../src/app";
import { createProf, getAlleProfs } from "../../src/services/ProfService";
import { ProfResource } from "../../src/Resources";
import { performAuthentication, supertestWithAuth } from "../supertestWithAuth";
import { Prof } from "../../src/model/ProfModel";

let max: ProfResource;
let profId: string;

beforeEach(async () => {
    
    max = await Prof.create({
        name: "Max",
        campusID: "mamu2893",
        password: "AZgs412",
        admin: false
    });
    profId = max.id!;

    await performAuthentication("mamu2893","AZgs412");
});

test("POST, einfacher Positivtest", async () => {
    // arrange:
    // nichts zu tun

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.post("/api/prof")
        .send({
            name: "Mein Prof",
            campusID: "MP",
            password: "abcABC123!§",
            admin: false
        });

    // assert:
    // Prüfe Response    
    expect(response.status).toBe(201);
    expect(response.body.name).toBe("Mein Prof");
    expect(response.body.campusID).toBe("MP");
    expect(response.body.admin).toBe(false);
    expect(response.body.password).toBeUndefined();
    expect(response.body.id).toBeDefined();
    // Prüfe Datenbank
    const profs = await getAlleProfs();
    // Sie können folgende Zeile für eigene Tests übernehmen, jedoch
    // müssen Sie dann zwingend erklären können, was some bedeutet, wo es definiert wird
    // und was die Argumente sind.
    expect(profs.some(p => p.id === response.body.id)).toBe(true);
})

test("PUT, einfacher Positivtest", async () => {
    // arrange:
    const profRes = await createProf({
        name: "Mein Prof",
        campusID: "MP",
        password: "abcABC123!§",
        admin: false
    });

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.put(`/api/prof/${profRes.id}`)
        .send({
            id: profRes.id,
            name: "Anderer Prof",
            campusID: "AP",
            admin: false
        });

    // assert:
    // Prüfe Response
    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Anderer Prof");
    expect(response.body.campusID).toBe("AP");
    expect(response.body.admin).toBe(false);
    expect(response.body.password).toBeUndefined();
    expect(response.body.id).toBe(profRes.id);
    // Prüfe Datenbank
    const profs = await getAlleProfs();
    // Prüfe Datenbank
    // Sie können folgende Zeile für eigene Tests übernehmen, jedoch
    // müssen Sie dann zwingend erklären können, was some bedeutet, wo es definiert wird
    // und was die Argumente sind.
    expect(profs.some(p => p.id === response.body.id && p.name === "Anderer Prof")).toBe(true);
})

test("DELETE, einfacher Positivtest", async () => {
    // arrange:
    const profRes = await createProf({
        name: "Mein Prof",
        campusID: "MP",
        password: "abcABC123!§",
        admin: false
    });

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.delete(`/api/prof/${profRes.id}`).send();

    // assert:
    // Prüfe Response
    expect(response.status).toBe(204);
    // Prüfe Datenbank
    expect((await getAlleProfs())
        .every(p => p.id !== profRes.id)
    ).toBe(true);
})

// Test für GET /api/prof/alle können selbst geschrieben werden.

//arrage:
test("Get, alle Profs", async () => {
    const prof = await createProf({
        name: "Mein Prof",
        campusID: "MP",
        password: "abcABC123!§",
        admin: false
    });

    //act:
    const response = await supertestWithAuth(app).get(`/api/prof/alle`);

    //assert:
    expect(response.statusCode).toBe(200);

    const profRes = response.body as ProfResource[];
    expect(profRes.some(p => p.id === prof.id)).toBe(true);
})

test("POST, duplicate campusID", async () => {
    const prof = await createProf({
        name: "Mein Prof",
        campusID: "MP",
        password: "abcABC123!§",
        admin: false
    });

    const response = await supertestWithAuth(app).post(`/api/prof`).send({
        name: "Prof",
        campusID: "MP",
        password: "abcA23!§",
        admin: false
    })

    expect(response.statusCode).toBe(400);
})

test("POST, fehlende Felder", async () => {
    const response = await supertestWithAuth(app).post(`/api/prof`).send({
        name: "Prof",
        campusID: "MP",
    })

    expect(response.statusCode).toBe(400);
})
