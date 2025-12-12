import app from "../../src/app";
import { createGebiet, getAlleGebiete } from "../../src/services/GebietService";
import { GebietResource, ProfResource } from "../../src/Resources";
import { Prof } from "../../src/model/ProfModel";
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

test("POST, einfacher Positivtest", async () => {
    const testee = supertestWithAuth(app);
    const response = await testee.post("/api/gebiet")
        .send({
            name: "Ein Gebiet",
            public: true,
            verwalter: profId,
            beschreibung: "beschreibung"
        });

    expect(response.status).toBe(201);
    const createdGebiet = response.body as GebietResource;
    expect(createdGebiet.name).toBe("Ein Gebiet");
    expect(createdGebiet.public).toBe(true);
    expect(createdGebiet.verwalter).toBe(profId);

    const alle = await getAlleGebiete();
    expect(alle.find(gebiete => gebiete.id === createdGebiet.id)).toBeDefined();
});

test("PUT, einfacher Positivtest", async () => {
    const gebietRes = await createGebiet({
        name: "Ein Gebiet",
        public: true,
        verwalter: profId,
        beschreibung: "beschreibung"
    });

    const testee = supertestWithAuth(app);
    const response = await testee.put(`/api/gebiet/${gebietRes.id}`)
        .send({
            id: gebietRes.id,
            name: "Ein anderes Gebiet",
            public: true,
            verwalter: profId,
            beschreibung: "beschreibung"
        });

    expect(response.status).toBe(200);
    const updatedGebiet = response.body as GebietResource;
    expect(updatedGebiet.name).toBe("Ein anderes Gebiet");
    expect(updatedGebiet.public).toBe(true);
    expect(updatedGebiet.verwalter).toBe(profId);

    const updated = await getAlleGebiete();
    expect(updated.find(gebiete => gebiete.id === updatedGebiet.id)).toBeDefined();
})

test("DELETE, einfacher Positivtest", async () => {
    const gebietRes = await createGebiet({
        name: "Ein Gebiet",
        public: true,
        verwalter: profId,
        beschreibung: "beschreibung"
    });

    const testee = supertestWithAuth(app);
    const response = await testee.delete(`/api/gebiet/${gebietRes.id}`);

    expect(response.status).toBe(204);

    const deleted = await getAlleGebiete();
    expect(deleted.find(gebiete => gebiete.id)).toBeUndefined();
})

test("GET, einfacher Positivtest", async () => {
    const gebietRes = await createGebiet({
        name: "Ein Gebiet",
        public: true,
        verwalter: profId,
        beschreibung: "beschreibung"
    });

    const testee = supertestWithAuth(app);
    const response = await testee.get(`/api/gebiet/alle`);

    expect(response.status).toBe(200);

    const gebiete = response.body as GebietResource[];
    expect(gebiete.find(gebiete => gebiete.id)).toBeDefined();
})