import { GebietResource, ProfResource } from "../../src/Resources";
import { createGebiet, deleteGebiet, getAlleGebiete, getGebiet, updateGebiet } from "../../src/services/GebietService";
import { createProf } from "../../src/services/ProfService";
import { createThema } from "../../src/services/ThemaService";

let geb: GebietResource;
let geb2: GebietResource;
let profId: string;
let max: ProfResource;

beforeEach(async () => {
    max = await createProf({
        name: "Max Mustermann",
        titel: "Dr.",
        campusID: "mamu3784",
        admin: false,
        password: "dwD23n"
    })

    profId = max.id!;

    geb = await createGebiet({
        name: "Geschlossenes Gebiet",
        beschreibung: "eine Beschreibung",
        public: false,
        closed: false,
        verwalter: profId
    });

    geb2 = await createGebiet({
        name: "Offenes Gebiet",
        beschreibung: "eine Beschreibung",
        public: true,
        closed: false,
        verwalter: profId
    });

})

test("Gebiet erstellen", async () => {
    expect(geb).toBeDefined();
    expect(geb.name).toBe("Geschlossenes Gebiet");
    expect(geb.beschreibung).toBe("eine Beschreibung");
    expect(geb.public).toBe(false);
    expect(geb.closed).toBe(false);
    expect(geb.verwalter).toBe(profId);
});

test("ProfId nicht angegeben", async () => {
    const all = await getAlleGebiete();

    expect(all.length).toBe(1);
    expect(all[0].name).toBe("Offenes Gebiet");
    expect(all[0].public).toBe(true);
})


test("ProfId angegeben", async () => {
    const all = await getAlleGebiete(profId);

    const gebiet = all.map(geb => geb.name);
    expect(gebiet).toContain("Geschlossenes Gebiet");
    expect(gebiet).toContain("Offenes Gebiet");
})

test("getGebiet: gültige ID", async () => {
    const result = await getGebiet(geb.id!);

    expect(result).toBeDefined();
    expect(result.id).toBe(geb.id);
    expect(result.name).toBe(geb.name);
    expect(result.beschreibung).toBe(geb.beschreibung);
    expect(result.public).toBe(geb.public);
    expect(result.closed).toBe(geb.closed);
    expect(result.verwalter).toBe(profId);
})

test("getGebiet: ungültige ID", async () => {
    await expect(getGebiet("falsch"))
        .rejects.toThrow();
})

test("updateGebiet: alle Felder", async () => {
    const update = await updateGebiet({
        id: geb.id!,
        name: "Neues Gebiet",
        beschreibung: "neue Beschreibung",
        public: true,
        closed: true,
        verwalter: "wird ignoriert"
    })
})

test("Gebiet löschen", async () => {
    const gebiet = await getGebiet(geb.id!);
    expect(gebiet).toBeDefined();
    expect(gebiet.id).toBe(geb.id);

    await deleteGebiet(geb.id!);

    await expect(getGebiet(geb.id!))
        .rejects.toThrow();
})

test("Gebiet löschen: Thema offen", async () => {
    const thema = await createThema({
        titel: "ein Thema",
        beschreibung: "eine Beschreibung",
        literatur: "literatur",
        abschluss: "msc",
        status: "offen",
        betreuer: profId,
        gebiet: geb.id!
    });

    await expect(deleteGebiet(geb.id!))
        .rejects.toThrow();
})