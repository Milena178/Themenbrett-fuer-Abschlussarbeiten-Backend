import { HydratedDocument } from "mongoose";
import { IProf, Prof } from "../../src/model/ProfModel";

let max: HydratedDocument<IProf>;

beforeEach(async () => {
    max = await Prof.create({ name: "Max", campusID: "mamu2893", password: "AZgs412", admin: false });
})

test("Prof Testen", async () => {
    expect(max.name).toBe("Max");
    expect(max.campusID).toBe("mamu2893");
    expect(max.password).not.toBe("AZgs412");
    expect(max.admin).toBe(false);
});

test("require Testen", async()=>{
    const req = await Prof.find({campusID: "mamu2893"}).exec();
    expect(req).toHaveLength(1);
})


test("require Testen2", async()=>{
    const req = await Prof.find({campusID: "wodu3891"}).exec();
    expect(req).toHaveLength(0);
})
