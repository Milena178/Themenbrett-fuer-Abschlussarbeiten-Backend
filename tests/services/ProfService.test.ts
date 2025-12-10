import { Prof } from "../../src/model/ProfModel";
import { ProfResource } from "../../src/Resources";
import { createProf, deleteProf, getAlleProfs, updateProf } from "../../src/services/ProfService";

let max: ProfResource;
let profId: string;

beforeEach(async () => {
    max = await createProf({
        name: "Max Mustermann",
        titel: "Dr.",
        campusID: "mamu3784",
        admin: false,
        password: "dwD23n"
    })

    profId = max.id!;

})
test("Prof erstellt, ohne Passwort zurückgeben ", async () => {
    expect(max).toBeDefined();
    expect(max.name).toBe("Max Mustermann");
    expect(max.titel).toBe("Dr.");
    expect(max.campusID).toBe("mamu3784");
    expect(max.admin).toBe(false);
    expect(max.password).toBeUndefined();
})

test("updateProf: alle Felder", async () => {
    const update = await updateProf({
        id: profId,
        name: "Alex",
        titel: "Prof",
        campusID: "almu1823",
        admin: true,
        password: "fwefjkdsn224"
    })
})

test("getProf: ungültige ID", async () => {
    let prof = await Prof.findById(profId).exec();
    expect(prof).toBeDefined();

    await deleteProf(profId);

    prof = await Prof.findById(profId).exec();
    expect(prof).toBeNull();
})

test("deleteProf: ungültige ID", async () => {
    await expect(deleteProf("falsch"))
        .rejects.toThrow();
})

test("Prof prüfen", async () => {
    let prof = await getAlleProfs();
    expect(prof).toBeDefined();
})