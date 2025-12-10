import { GebietResource, ProfResource, ThemaResource } from "../../src/Resources";
import { createGebiet } from "../../src/services/GebietService";
import { createProf } from "../../src/services/ProfService";
import { createThema, deleteThema, getAlleThemen, getThema, updateThema } from "../../src/services/ThemaService"

let profId: string;
let max: ProfResource;
let geb: GebietResource;
let thema: ThemaResource;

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

    thema = await createThema({
        titel: "ein Thema",
        beschreibung: "eine Beschreibung",
        literatur: "literatur",
        abschluss: "msc",
        status: "offen",
        betreuer: profId,
        gebiet: geb.id!
    });
})
test("Gebiet existiert nicht", async () => {
    await expect(getAlleThemen("falsch"))
        .rejects.toThrow();
})

test("Alle Themen zurückgeben", async () => {
    await createThema({
        titel: "ein Thema",
        beschreibung: "eine Beschreibung",
        literatur: "literatur",
        abschluss: "msc",
        status: "offen",
        betreuer: profId,
        gebiet: geb.id!
    });

    await createThema({
        titel: "ein anderes Thema",
        beschreibung: "eine andere Beschreibung",
        literatur: "literatur",
        abschluss: "any",
        status: "offen",
        betreuer: profId,
        gebiet: geb.id!
    });

    const result = await getAlleThemen(geb.id!);
    const titel = result.map(tit => tit.titel);
    expect(titel).toContain("ein Thema");
    expect(titel).toContain("ein anderes Thema");
})

test("getThema: gültige ID", async () => {
    const result = await getThema(thema.id!);

    expect(result).toBeDefined();
    expect(result.id).toBe(thema.id);
    expect(result.titel).toBe(thema.titel);
    expect(result.beschreibung).toBe(thema.beschreibung);
    expect(result.literatur).toBe(thema.literatur);
    expect(result.abschluss).toBe(thema.abschluss);
    expect(result.status).toBe(thema.status);
    expect(result.betreuer).toBe(profId);
    expect(result.gebiet).toBe(geb.id);
})

test("getThema: ungültige ID", async () => {
    await expect(getThema("falsch"))
        .rejects.toThrow();
})

test("updateThema: alle Felder", async () => {
    const update = await updateThema({
        id: thema.id!,
        titel: "neues Thema",
        beschreibung: "neue Beschreibung",
        literatur: "literatur",
        abschluss: "bsc",
        status: "reserviert",
        betreuer: profId,
        gebiet: geb.id!
    })
})

test("Gebiet löschen", async () => {
    const themas = await getThema(thema.id!);
    expect(themas).toBeDefined();
    expect(themas.id).toBe(thema.id);

    await deleteThema(thema.id!);

    await expect(getThema(thema.id!))
        .rejects.toThrow();
})

test("Gebiet mit falscher ID", async () => {
    await expect(getThema("falsch"))
        .rejects.toThrow();
})

test("Alle Themen zurückgeben", async () => {
    await expect(createThema({
        titel: "Thema",
        beschreibung: "Beschreibung",
        literatur: "literatur",
        abschluss: "msc",
        status: "reserviert",
        betreuer: profId,
        gebiet: geb.id!
    })).rejects.toThrow();
})