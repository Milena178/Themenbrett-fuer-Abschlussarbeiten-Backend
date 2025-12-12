import app from "../../src/app";
import "restmatcher"; // Stelle neue Jest-Matcher zur Verfügung
import supertest from "supertest";
import { ProfResource } from "../../src/Resources";
import { Prof } from "../../src/model/ProfModel";
import { createGebiet } from "../../src/services/GebietService";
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

test("POST, fehlender verwalter", async () => {
    // arrange:
    // nichts zu tun

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.post("/api/gebiet")
        .send({
            name: "Ein Gebiet",
            beschreibung: "Eine Beschreibung",
            public: true,
            closed: false,
        });

    // assert:
    // Prüfe Response    
    expect(response).toHaveValidationErrorsExactly({
        status: "400",
        body: "verwalter"
    })
})

test("POST, positiv", async () => {
    // arrange:
    // nichts zu tun

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.post("/api/gebiet")
        .send({
            name: "Ein Gebiet",
            verwalter: profId,
            beschreibung: "Eine Beschreibung",
            public: true,
            closed: false,
        });

    // assert:
    // Prüfe Response    
    expect(response.status).toBe(201);
    expect(response.body.verwalter).toBe(profId);
})

test("PUT, Konsistenz ID in Parameter und Body", async () => {
    // arrange:
    const gebietRes = await createGebiet({
        name: "Ein Gebiet",
        verwalter: profId,
        beschreibung: "Eine Beschreibung",
        public: true,
        closed: false,
    });
    const anderesGebiet = await createGebiet({
        name: "Gebiet",
        verwalter: profId,
        beschreibung: "Beschreibung",
        public: true,
        closed: false,
    });

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.put(`/api/gebiet/${gebietRes.id}`)
        .send({
            id: anderesGebiet.id, // andere ID als in Parameter
            name: "Thema geändert",
            verwalter: profId,
            beschreibung: "Neue Beschreibung",
            public: true,
            closed: false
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
    const response = await testee.delete(`/api/gebiet/keineMongoID`).send();

    // assert:
    // Prüfe Response
    expect(response).statusCode(
        "4xx" // target url existiert nicht, also eigentlich 404, hier trotzdem auch 400 ok, weil viel einfacher zu validieren
    )
})
