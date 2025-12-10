import { HydratedDocument, Types } from "mongoose";
import { Gebiet } from "../model/GebietModel";
import { GebietResource, ProfResource } from "../../src/Resources";
import { Thema } from "../model/ThemaModel";
import { dateToString } from "./ServiceHelper";
import { Prof } from "../model/ProfModel";

/**
 * Gibt alle Gebiete zurück, die für einen Prof sichtbar sind. Dies sind:
 * - alle öffentlichen (public) Gebiete
 * - alle eigenen Gebiete, dies ist natürlich nur möglich, wenn die profId angegeben ist.
 */
export async function getAlleGebiete(profId?: string): Promise<GebietResource[]> {
      const publicGebiete = await Gebiet.find({ public: true })
            .populate<{ verwalter: HydratedDocument<ProfResource> }>("verwalter")
            .exec();

      const alleGebiete = [...publicGebiete];

      if (profId) {
            const eigeneGebiete = await Gebiet.find({ verwalter: profId })
                  .populate<{ verwalter: HydratedDocument<ProfResource> }>("verwalter")
                  .exec();

            alleGebiete.push(...eigeneGebiete);
      }

      const alleGebieteRes = await Promise.all(alleGebiete.map(async (gebiet) => {
            const themenCount = await Thema.countDocuments({ gebiet: gebiet._id }).exec();
            return {
                  id: gebiet.id,
                  name: gebiet.name,
                  beschreibung: gebiet.beschreibung,
                  public: gebiet.public,
                  closed: gebiet.closed,
                  verwalter: gebiet.verwalter ? gebiet.verwalter.id: null,
                  verwalterName: gebiet.verwalter ? gebiet.verwalter.name: undefined,
                  createdAt: gebiet.createdAt ? dateToString(gebiet.createdAt): undefined,
                  anzahlThemen: themenCount
            };
      }));
      return alleGebieteRes;
}

      /**
       * Liefert das Gebiet mit angegebener ID.
       * Falls kein Gebiet gefunden wurde, wird ein Fehler geworfen.
       */
      export async function getGebiet(id: string): Promise<GebietResource> {
            const gebiet = await Gebiet.findById(id)
                  .populate<{ verwalter: HydratedDocument<ProfResource> }>("verwalter")
                  .exec();


            if (!gebiet) {
                  throw new Error("Gebiet mit angegebener ID nicht gefunden");
            }

            const themenCount = await Thema.countDocuments({ gebiet: gebiet._id }).exec();

            return {
                  id: gebiet.id,
                  name: gebiet.name,
                  beschreibung: gebiet.beschreibung,
                  public: gebiet.public,
                  closed: gebiet.closed,
                  verwalter: gebiet.verwalter?.id,
                  verwalterName: gebiet.verwalter?.name,
                  createdAt: gebiet.createdAt ? dateToString(gebiet.createdAt): undefined,
                  anzahlThemen: themenCount
            };
      }

      /**
       * Erzeugt das Gebiet.
       */
      export async function createGebiet(gebietResource: GebietResource): Promise<GebietResource> {
            const prof = await Prof.findById(gebietResource.verwalter);
            if (!prof) throw new Error ("Ungültiger Prof");
                  
            const created = await Gebiet.create({
                  name: gebietResource.name,
                  beschreibung: gebietResource.beschreibung,
                  public: gebietResource.public,
                  closed: gebietResource.closed,
                  verwalter: gebietResource.verwalter,
            });

            const gebiet = await Gebiet.findById(created.id)
                  .populate<{ verwalter: HydratedDocument<ProfResource> }>("verwalter")
                  .exec();

            if (!gebiet) throw new Error("Gebiet mit angegebener ID nicht gefunden")

            return {
                  id: gebiet.id,
                  name: gebiet.name,
                  beschreibung: gebiet.beschreibung,
                  public: gebiet.public,
                  closed: gebiet.closed,
                  verwalter: gebiet.verwalter?.id,
                  verwalterName: gebiet.verwalter?.name,
                  createdAt: gebiet.createdAt ? dateToString(gebiet.createdAt): undefined,
                  anzahlThemen: 0
            };
      }

      /**
       * Ändert die Daten eines Gebiets.
       * Aktuell können nur folgende Daten geändert werden:
       *       name, beschreibung, public, closed.
       * Falls andere Daten geändert werden, wird dies ignoriert.
       */
      export async function updateGebiet(gebietResource: GebietResource): Promise<GebietResource> {
            const gebiet = await Gebiet.findById(gebietResource.id)
            .populate<{verwalter: HydratedDocument<ProfResource>}>("verwalter")
            .exec();

            if (!gebiet) {
                  throw new Error(`Kein Gebiet mit der id ${gebietResource.id} gefunden, änderung nicht möglich`)
            }

            gebiet.name = gebietResource.name;
            gebiet.beschreibung = gebietResource.beschreibung;
            gebiet.public = gebietResource.public ?? false;
            gebiet.closed = gebietResource.closed ?? false;
            
            const saveGebiet = await gebiet.save();

            const themenCount = await Thema.countDocuments({ gebiet: saveGebiet._id }).exec();

            return {
                  id: saveGebiet.id,
                  name: saveGebiet.name,
                  beschreibung: saveGebiet.beschreibung,
                  public: saveGebiet.public,
                  closed: saveGebiet.closed,
                  verwalter: saveGebiet.verwalter?.id,
                  verwalterName: saveGebiet.verwalter?.name,
                  createdAt: saveGebiet.createdAt ? dateToString(saveGebiet.createdAt): undefined,
                  anzahlThemen: themenCount
            };
      }

      /**
       * Beim Löschen wird das Gebiet über die ID identifiziert.
       * Falls ein Gebiet nicht gefunden wurde, oder ein dazugehöriges Thema noch offen ist
       * (oder aus anderen Gründen nicht gelöscht werden kann) wird ein Fehler geworfen.
       */
      export async function deleteGebiet(id: string): Promise<void> {
            if (!id) {
                  throw new Error('Keine id, löschen nicht möglich')
            }

            const offen = await Thema.find({ gebiet: new Types.ObjectId(id), status: "offen" }).exec();
            if (offen.length > 0) {
                  throw new Error('Löschen nicht möglich, offene Themen vorhanden');
            }

            //Alle Themen im Gebiet löschen
            await Thema.deleteMany({ gebiet: new Types.ObjectId(id) }).exec();

            const res = await Gebiet.deleteOne({ _id: new Types.ObjectId(id) }).exec();
            if (res.deletedCount !== 1) {
                  throw new Error(`Kein Gebiet mit der id ${id} gelöscht`);
            }
      }
