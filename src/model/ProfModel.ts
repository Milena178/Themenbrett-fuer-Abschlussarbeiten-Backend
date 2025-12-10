import { Model, model, Schema } from "mongoose"
import bcrypt from "bcryptjs"; // https://www.npmjs.com/package/bcryptjs
export interface IProf {
    name: string;
    titel?: string;
    campusID: string;
    password: string;
    admin: boolean;
}
//Custom Method definieren
export interface IProfMethods {
    comparePassword(candidatePassword: string): Promise<boolean>;
    isCorrectPassword(candidatePassword: string): Promise<boolean>;
}

type ProfModel = Model<IProf, {}, IProfMethods>; //Angaben des Methodeninterfaces

const ProfSchema = new Schema<IProf, ProfModel, IProfMethods>({
    name: { type: String, required: true },
    titel: { type: String },
    campusID: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    admin: { type: Boolean, default: false }
});

//Passwort Hashen
ProfSchema.pre("save", async function () {
    if (this.isModified("password")) {
        const hashedPassword = await bcrypt.hash(this.password, 10); //passwort in Hash umwandlen 
        this.password = hashedPassword;
    }
});

//passwort vergleichen
ProfSchema.method("comparePassword",
    async function (candidatePassword: string): Promise<boolean> {
        return bcrypt.compare(candidatePassword, this.password);
    });

//Hashen prüfen
ProfSchema.method("isCorrectPassword",
    async function (candidatePassword: string): Promise<boolean> {
        if (this.isModified("password")) {
            throw new Error("Password not hashed")
        }
        //Passwort vergleichen
        return bcrypt.compare(candidatePassword, this.password);
    });

export const Prof = model<IProf, ProfModel>("Prof", ProfSchema);
