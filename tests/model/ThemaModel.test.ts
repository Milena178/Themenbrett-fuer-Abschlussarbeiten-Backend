import { HydratedDocument } from "mongoose";
import { IThema, Thema } from "../../src/model/ThemaModel";
import { IGebiet, Gebiet } from "../../src/model/GebietModel";
import { IProf, Prof } from "../../src/model/ProfModel";

let max: HydratedDocument<IProf>;
let geb: HydratedDocument<IGebiet>;
let theme: HydratedDocument<IThema>;

beforeEach(async () => {
    max = await Prof.create({ name: "Max", campusID: "mamu2893", password: "AZgs412", admin: false });
    geb = await Gebiet.create({ name: "Informatik", public: true, closed: false, verwalter: max._id });
    theme = await Thema.create({ titel: "Web Projekt", beschreibung: "Backend erstellen", literatur: "Bücher", abschluss:  "bsc", status: "offen", gebiet: geb._id, betreuer: max._id});
})

test("Thema Testen", async () => {
    expect(theme.titel).toBe("Web Projekt");
    expect(theme.beschreibung).toBe("Backend erstellen");
    expect(theme.literatur).toBe("Bücher");
    expect(theme.abschluss).toBe("bsc");
    expect(theme.status).toBe("offen");
    expect(theme.gebiet.toString()).toBe(geb._id.toString());
    expect(theme.betreuer.toString()).toBe(max._id.toString());
});

test("updateAt testen", async () => {
    expect(theme.updatedAt).toBeDefined();
})

test("require Testen", async()=>{
    const req = await Thema.find({titel: "Web Projekt"}).exec();
    expect(req).toHaveLength(1);
})

test("require Testen2", async()=>{
    const req = await Thema.find({titel: "Mathe Projekt"}).exec();
    expect(req).toHaveLength(0);
})