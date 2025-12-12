import app from "../../src/app";
import "restmatcher"; // Stelle neue Jest-Matcher zur Verfügung
import supertest from "supertest";
import { createThema } from "../../src/services/ThemaService";
import { ProfResource } from "../../src/Resources";
import { HydratedDocument } from "mongoose";
import { Gebiet, IGebiet } from "../../src/model/GebietModel";
import { Prof } from "../../src/model/ProfModel";
import { performAuthentication, supertestWithAuth } from "../supertestWithAuth";

let max: ProfResource;
let profId: string;
let geb: HydratedDocument<IGebiet>;

beforeEach(async () => {
    max = await Prof.create({
        name: "Max",
        campusID: "mamu2893",
        password: "AZgs412",
        admin: false
    });
    profId = max.id!;

    await performAuthentication("mamu2893","AZgs412");

    geb = await Gebiet.create({
        name: "Ein Gebiet",
        public: true,
        closed: false,
        verwalter: max.id
    })
});

test("POST, fehlender Betreuer", async () => {
    // arrange:
    // nichts zu tun

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.post("/api/thema")
        .send({
            titel: "Ein Titel",
            beschreibung: "Eine Beschreibung",
            literatur: "Eine Literatu",
            abschluss: "Bachelor",
            gebiet: geb.id,
        });

    // assert:
    // Prüfe Response    
    expect(response).toHaveValidationErrorsExactly({
        status: "400",
        body: "betreuer"
    })
})

test("POST, positiv", async () => {
    // arrange:
    // nichts zu tun

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.post("/api/thema")
        .send({
            titel: "Ein Titel",
            beschreibung: "Eine Beschreibung",
            literatur: "Eine Literatu",
            abschluss: "bsc",
            gebiet: geb.id,
            betreuer: profId
        });

    // assert:
    // Prüfe Response    
    expect(response.status).toBe(201);
    expect(response.body.betreuer).toBe(profId);
})

test("PUT, Konsistenz ID in Parameter und Body", async () => {
    // arrange:
    const themaRes = await createThema({
        titel: "Ein Titel",
        beschreibung: "Eine Beschreibung",
        betreuer: profId,
        gebiet: geb.id
    });
    const anderesThema = await createThema({
        titel: "Titel",
        beschreibung: "Beschreibung",
        betreuer:profId,
        gebiet: geb.id
    });

    // act:
    const testee = supertestWithAuth(app);
    const response = await testee.put(`/api/thema/${themaRes.id}`)
        .send({
            id: anderesThema.id, // andere ID als in Parameter
            titel: "Thema geändert",
            beschreibung: "Neue Beschreibung",
            betreuer: profId,
            gebiet: geb.id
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
    const response = await testee.delete(`/api/thema/keineMongoID`).send();

    // assert:
    // Prüfe Response
    expect(response).statusCode(
        "4xx" // target url existiert nicht, also eigentlich 404, hier trotzdem auch 400 ok, weil viel einfacher zu validieren
    )
})