import { HydratedDocument } from "mongoose";
import { IProf, Prof } from "../../src/model/ProfModel";


const max: IProf = {
    name: "Max",
    campusID: "mamu2893",
    password: "AZgs412",
    admin: false
}

test("Password Vergleich vor dem speichern", async () => {
    const prof = new Prof(max);
    expect(await prof.comparePassword("AZgs412")).toBeFalsy();

    await expect(async () => await prof.isCorrectPassword(max.password))
        .rejects.toThrow("Password not hashed");
});

test("Passwort Vergleich nach dem speichern", async () => {
    const prof = new Prof(max);
    expect(prof).toBeDefined();
    expect(prof.name).toBe(max.name);
    expect(prof.campusID).toBe(max.campusID);

    await prof.save(); //Dokument speichern 

    await expect(async () => await prof.isCorrectPassword(max.password))
        .resolves.toBeTruthy();
    await expect(async () => await prof.isCorrectPassword("Falsches Passwort"))
        .resolves.toBeFalsy();
})