import { HydratedDocument } from "mongoose";
import { IGebiet, Gebiet } from "../../src/model/GebietModel";
import { IProf, Prof } from "../../src/model/ProfModel";

let geb: HydratedDocument<IGebiet>;
let max: HydratedDocument<IProf>;

beforeEach(async () => {
    max = await Prof.create({ name: "Max", campusID: "mamu2893", password: "AZgs412", admin: false });
    geb = await Gebiet.create({ name: "Informatik", public: true, closed: false, verwalter: max._id });

})

test("Gebiet und Verwalter testen", async () => {
    expect(geb.name).toBe("Informatik");
    expect(geb.public).toBe(true);
    expect(geb.closed).toBe(false);
    expect(geb.verwalter.toString()).toBe(max._id.toString());
});

test("CreatedAt testen", async () => {
    expect(geb.createdAt).toBeDefined();
})

test("require Testen", async()=>{
    const req = await Gebiet.find({name: "Mathe"}).exec();
    expect(req).toHaveLength(0);
})

test("require Teste2", async()=>{
    const req = await Gebiet.find({name: "Informatik"}).exec();
    expect(req).toHaveLength(1);
})