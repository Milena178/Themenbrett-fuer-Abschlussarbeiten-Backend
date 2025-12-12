import app from "../../src/app";
import { Prof } from "../../src/model/ProfModel";
import { ProfResource } from "../../src/Resources";
import { createProf } from "../../src/services/ProfService";
import "restmatcher"; // Stelle neue Jest-Matcher zur Verfügung
import supertest from "supertest";
import { performAuthentication, supertestWithAuth } from "../supertestWithAuth";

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

test("POST, fehlende CampusID", async () => {
    // arrange:
    // nichts zu tun

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.post("/api/prof")
        .send({
            name: "Mein Prof",
            password: "abcABC123!§",
            admin: false
        });

    // assert:
    // Prüfe Response    
    expect(response).toHaveValidationErrorsExactly({
        status: "400",
        body: "campusID"
    })

})


test("PUT, Konsistenz ID in Parameter und Body", async () => {
    // arrange:
    const profRes = await createProf({
        name: "Mein Prof",
        campusID: "MP",
        password: "abcABC123!§",
        admin: false
    });
    const andererProfRes = await createProf({
        name: "Anderer Prof",
        campusID: "AP",
        password: "abcABC123!§",
        admin: false
    });

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.put(`/api/prof/${profRes.id}`)
        .send({
            id: andererProfRes.id, // andere ID als in Parameter
            name: "Mein Prof Änderung",
            campusID: "MP",
            admin: false
        });

    // assert:
    // Prüfe Response
    expect(response).toHaveValidationErrorsExactly({
        status: "400",
        body: "id", params: "id" // Fehler in Parameter und(!) Body
    })
    
})

test("DELETE, keine MongoID", async () => {
    // arrange:
    // nichts zu tun

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.delete(`/api/prof/keineMongoID`).send();

    // assert:
    // Prüfe Response
    expect(response).statusCode(
        "4xx" // target url existiert nicht, also eigentlich 404, hier trotzdem auch 400 ok, weil viel einfacher zu validieren
    )
})

// Weitere Tests können selbst geschrieben werden.
test("POST, positiv", async () => {
    // arrange:
    // nichts zu tun

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.post("/api/prof")
        .send({
            name: "Mein Prof",
            password: "abcABC123!§",
            campusID: "dwe2343",
            admin: false
        });

    // assert:
    // Prüfe Response    
    expect(response.status).toBe(201);
    expect(response.body.password).not.toBe("abcABC123!§");
})