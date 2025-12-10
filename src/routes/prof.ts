import express from "express";
import { ProfResource } from "../../src/Resources";
import { createProf, deleteProf, getAlleProfs, updateProf } from "../services/ProfService";
import { body, param, matchedData, validationResult } from "express-validator";

export const profRouter = express.Router();

profRouter.get("/alle",
    async (_req, res) => {
        const profs = await getAlleProfs();
        res.send(profs); // Default Status 200
    })

profRouter.get("/",
    async (_req, res, _next) => {
        res.set("Allow", "POST")
        res.sendStatus(405);
    });

profRouter.get("/:id",
    async (_req, res, _next) => {
        res.set("Allow", "PUT, DELETE")
        res.sendStatus(405);
    });


// Validierung
profRouter.post("/",
    body("name").isString().isLength({ min: 1, max: 100 }),
    body("campusID").isString().isLength({ min: 1, max: 100 }),
    body("password").isStrongPassword(),
    body("admin").isBoolean(),
    body("id").not().exists(),

    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400)
                .send({ errors: errors.array() });
            return;
        }

        try {
            const profData = matchedData(req) as ProfResource;
            const created = await createProf(profData);
            res.status(201).send(created);
        } catch (err) {
            res.sendStatus(400);
        }
    }
);
/** 
 * Alternative zur Erzeugung der Fehler im Handler:
 * mit custom error handler bei Validation: 
 * ```
 * custom(req) => {
 *     if (req.body.id !== req.params.id) {
 *       ...
 *      }
 * }
 *  ```
 * und diese Custom-Validation bei param("id") und body("id") einfügen.
 */
profRouter.put("/:id",
    param("id").isString(),
    body("id").isString(),
    body("name").isString().isLength({ min: 1, max: 100 }),
    body("campusID").exists().isString().isLength({ min: 1, max: 100 }),
    body("password").optional().isStrongPassword(),
    body("admin").isBoolean(),

    param("id").custom((value, { req }) => {
        if (value !== req.body!.id) throw new Error("ID falsch");
        return true;
    }),

    body("id").custom((value, { req }) => {
        if (value !== req.params!.id) throw new Error("ID falsch");
        return true;
    }),

    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400)
                .send({ errors: errors.array() });
            return;
        }

        try {
            const profData = matchedData(req) as ProfResource;
            const updated = await updateProf(profData);
            res.status(200).send(updated);
        } catch (err) {
            res.sendStatus(400);
        }
    });

profRouter.delete("/:id",
    param("id").isString(),

    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400)
                .send({ errors: errors.array() });
            return;
        }

        try {
            await deleteProf(req.params!.id);
            res.sendStatus(204)
        } catch (err) {
            res.sendStatus(400);
        }
    }
)




