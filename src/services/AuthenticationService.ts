import { Prof } from "../../src/model/ProfModel";
/**
 * Prüft Campus-ID und Passwort, bei Erfolg wird ein Objekt mit 
 * `id` und `role` ("u" für normaler User oder "a" für Admin) 
 * des Profs zurückgegeben
 * 
 * Falls kein Prof mit gegebener Campus-ID existiert oder das Passwort falsch ist, wird nur 
 * `false` zurückgegeben. Aus Sicherheitsgründen wird kein weiterer Hinweis gegeben.
 */
export async function login(campusID: string, password: string): Promise<{ id: string, role: "a" | "u" } | false> {
    const checkProf = await Prof.findOne({ campusID }).exec();
    if (!checkProf) {
        return false;
    }

    const checkPassword = await checkProf.comparePassword(password);
    if (!checkPassword) {
        return false;
    }

    return {
        id: checkProf.id,
        role: checkProf.admin ? "a" : "u", //ternärer Operator
    };
}