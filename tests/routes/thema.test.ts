import app from "../../src/app";
import { ProfResource, ThemaResource } from "../../src/Resources";
import { createThema, getAlleThemen } from "../../src/services/ThemaService";
import { Prof } from "../../src/model/ProfModel";
import { Gebiet, IGebiet } from "../../src/model/GebietModel";
import { HydratedDocument } from "mongoose";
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

test("POST, einfacher Positivtest", async () => {
    const testee = supertestWithAuth(app);
    const response = await testee.post("/api/thema")
        .send({
            titel: "Ein Thema",
            beschreibung: "blabla",
            literatur: "etwas",
            gebiet: geb.id,
            status: "offen",
            abschluss: "any",
            betreuer: profId
        });

    expect(response.status).toBe(201);
    const createdThema = response.body as ThemaResource;
    expect(createdThema.titel).toBe("Ein Thema");
    expect(createdThema.gebiet).toBe(geb.id);
});

test("POST, einfacher negativtest", async () => {
    const testee = supertestWithAuth(app);
    const response = await testee.post("/api/thema")
        .send({
            beschreibung: "blabla",
            literatur: "etwas",
            gebiet: geb.id,
            status: "offen",
            abschluss: "any",
            betreuer: profId
        });

    expect(response.status).toBe(400);
});

test("PUT, einfacher Positivtest", async () => {
    const themaRes = await createThema({
        titel: "Ein Thema",
        beschreibung: "bla",
        literatur: "etwas",
        gebiet: geb.id,
        status: "offen",
        abschluss: "any",
        betreuer: profId
    });
    
    const testee = supertestWithAuth(app);
    const response = await testee.put(`/api/thema/${themaRes.id}`)
        .send({
            id: themaRes.id,
            titel: "Thema",
            beschreibung: "blabla",
            literatur: "etwas",
            gebiet: geb.id,
            status: "offen",
            abschluss: "any",
            betreuer: profId
        });


    expect(response.status).toBe(200);
    const updatedThema = response.body as ThemaResource;
    expect(updatedThema.titel).toBe("Thema");
    expect(updatedThema.beschreibung).toBe("blabla");
    expect(updatedThema.literatur).toBe("etwas");
    expect(updatedThema.gebiet).toBe(geb.id);
    expect(updatedThema.status).toBe("offen");
    expect(updatedThema.abschluss).toBe("any");
    expect(updatedThema.betreuer).toBe(profId);

    const updated = await getAlleThemen(geb.id);
    expect(updated.find(themen => themen.id === updatedThema.id)).toBeDefined();
})

test("GET, einfacher Positivtest", async () => {
    const themaRes = await createThema({
        titel: "Ein Thema",
        beschreibung: "bla",
        literatur: "etwas",
        gebiet: geb.id,
        status: "offen",
        abschluss: "any",
        betreuer: profId
    });
    
    const testee = supertestWithAuth(app);
    const response = await testee.get(`/api/thema/${themaRes.id}`);

    expect(response.status).toBe(200);
    const thema = response.body as ThemaResource;
    expect(thema.titel).toBe("Ein Thema");
    expect(thema.beschreibung).toBe("bla");
    expect(thema.literatur).toBe("etwas");
    expect(thema.gebiet).toBe(geb.id);
    expect(thema.status).toBe("offen");
    expect(thema.abschluss).toBe("any");
    expect(thema.betreuer).toBe(profId);
})

test("DELETE, einfacher Positivtest", async () => {
    const themaRes = await createThema({
        titel: "Ein Thema",
        beschreibung: "bla",
        literatur: "etwas",
        gebiet: geb.id,
        status: "offen",
        abschluss: "any",
        betreuer: profId
    });

    const testee = supertestWithAuth(app);
    const response = await testee.delete(`/api/thema/${themaRes.id}`);

    expect(response.status).toBe(204);

    const deleted = await getAlleThemen(geb.id);
    expect(deleted.find(themen => themen.id)).toBeUndefined();
})
