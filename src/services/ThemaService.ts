import { HydratedDocument, Types } from "mongoose";
import { ProfResource, ThemaResource } from "../../src/Resources";
import { Thema } from "../model/ThemaModel";
import { Gebiet } from "../model/GebietModel";
import { Prof } from "../model/ProfModel";

/**
 * Gibt alle Themen in einem Gebiet zurück.
 * Wenn das Gebiet nicht gefunden wurde, wird ein Fehler geworfen.
 */
export async function getAlleThemen(gebietId: string): Promise<ThemaResource[]> {
        const notFound = await Gebiet.findById(gebietId).exec()
        if (!notFound) {
                throw new Error(`Kein Gebiet mit der ID ${gebietId} gefunden`)
        }

        const arrThemas = await Thema.find({ gebiet: gebietId })
                .populate<{betreuer: HydratedDocument<ProfResource>}>("betreuer")
                .exec();

        const arrThemaRes = arrThemas.map((thema) => ({
                id: thema.id,
                titel: thema.titel,
                beschreibung: thema.beschreibung,
                literatur: thema.literatur,
                abschluss: thema.abschluss,
                status: thema.status,
                betreuer: thema.betreuer.id,
                betreuerName: thema.betreuer.name,
                gebiet: thema.gebiet.toString(),
                updatedAt: thema.updatedAt?.toString()
        }));

        return arrThemaRes;
}

/**
 * Liefert die ThemaResource mit angegebener ID.
 * Falls kein Thema gefunden wurde, wird ein Fehler geworfen.
 */
export async function getThema(id: string): Promise<ThemaResource> {
        const thema = await Thema.findById(id)
                .populate<{betreuer: HydratedDocument<ProfResource>}>("betreuer")
                .exec();

        if (!thema) {
                throw new Error('Gebiet mit angegebener ID nicht gefunden');
        }

        return {
                id: thema.id,
                titel: thema.titel,
                beschreibung: thema.beschreibung,
                literatur: thema.literatur,
                abschluss: thema.abschluss,
                status: thema.status,
                betreuer: thema.betreuer?.id,
                betreuerName: thema.betreuer?.name,
                gebiet: thema.gebiet.toString(),
                updatedAt: thema.updatedAt?.toString()
        };
}

/**
 * Erzeugt ein Thema.
 * Daten, die berechnet werden aber in der gegebenen Ressource gesetzt sind, werden ignoriert.
 * Falls die Liste geschlossen (closed) ist, wird ein Fehler wird geworfen.
 */
export async function createThema(themaResource: ThemaResource): Promise<ThemaResource> {
        if (themaResource.status === "reserviert") {
                throw new Error("Liste ist geschlossen");
        }

        const gebiet = await Gebiet.findById(themaResource.gebiet).exec();
        if (!gebiet) {
                throw new Error ("Gebiet nicht gefunden");
        }

        const prof = await Prof.findById(themaResource.betreuer).exec();
        if(!prof){
                throw new Error ("Prof nicht gefunden");
        }

        const create = await Thema.create({
                titel: themaResource.titel,
                beschreibung: themaResource.beschreibung,
                literatur: themaResource.literatur,
                abschluss: themaResource.abschluss,
                status: themaResource.status,
                betreuer: themaResource.betreuer,
                gebiet: themaResource.gebiet,
        });

        const thema = await Thema.findById(create.id)
                .populate<{betreuer: HydratedDocument<ProfResource>}>("betreuer")
                .exec();
        
        if (!thema) {
                throw new Error('Thema mit angegebener ID nicht gefunden');
        }

        return {
                id: thema.id,
                titel: thema.titel,
                beschreibung: thema.beschreibung,
                literatur: thema.literatur,
                abschluss: thema.abschluss,
                status: thema.status,
                betreuer: thema.betreuer?.id,
                betreuerName: thema.betreuer?.name,
                gebiet: thema.gebiet.toString(),
                updatedAt: thema.updatedAt?.toString()
        }
}

/**
 * Updated ein Thema. Es können nur Titel, Beschreibung, Abschluss und Status geändert werden.
 * Aktuell können Themen nicht von einem Gebiet in ein anderes verschoben werden.
 * Auch kann der Betreuer nicht geändert werden.
 * Falls das Gebiet oder Betreuer geändert wurde, wird dies ignoriert.
 */
export async function updateThema(themaResource: ThemaResource): Promise<ThemaResource> {
        const thema = await Thema.findById(themaResource.id)
                .populate<{betreuer: HydratedDocument<ProfResource>}>("betreuer")
                .exec();

        if (!thema) {
                throw new Error(`Kein Thema mit der id ${themaResource.id} gefunden, änderung nicht möglich`)
        }

        thema.titel = themaResource.titel;
        thema.beschreibung = themaResource.beschreibung;

        if(themaResource.literatur !== undefined) thema.literatur = themaResource.literatur;
        if (themaResource.abschluss !== undefined) thema.abschluss = themaResource.abschluss as 'bsc' | 'msc' | 'any';
        if (themaResource.status !== undefined) thema.status = themaResource.status as 'offen' | 'reserviert';

        const saveThema = await thema.save();

        return {
                id: saveThema.id,
                titel: saveThema.titel,
                beschreibung: saveThema.beschreibung,
                literatur: saveThema.literatur,
                abschluss: saveThema.abschluss,
                status: saveThema.status,
                betreuer: saveThema.betreuer?.id,
                betreuerName: saveThema.betreuer?.name,
                gebiet: saveThema.gebiet.toString(),
                updatedAt: saveThema.updatedAt?.toString()
        };
}

/**
 * Beim Löschen wird das Thema über die ID identifiziert.
 * Falls es nicht gefunden wurde (oder aus
 * anderen Gründen nicht gelöscht werden kann) wird ein Fehler geworfen.
 */
export async function deleteThema(id: string): Promise<void> {
        const themaId = new Types.ObjectId(id);
        const res = await Thema.deleteOne({ _id: themaId }).exec();
        if (res.deletedCount !== 1) {
                throw new Error(`Kein Thema mit der ID ${id} gelöscht, ID nicht gültig `);
        }
}
