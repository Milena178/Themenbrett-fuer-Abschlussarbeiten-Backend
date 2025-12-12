import express from "express";
import { ProfResource } from "../../src/Resources";
import { createProf, deleteProf, getAlleProfs, updateProf } from "../services/ProfService";
import { body, param, matchedData, validationResult } from "express-validator";
import { Prof } from "../model/ProfModel";
import { optionalAuthentication, requiresAuthentication } from "./authentication";

export const profRouter = express.Router();

profRouter.get("/alle", optionalAuthentication,
    async (req, res) => {
        if (!req.role || req.role !== "a") {
            return res.sendStatus(403);
        }
        const profs = await getAlleProfs();
        res.send(profs); // Default Status 200
    })

profRouter.get("/", optionalAuthentication,
    async (req, res, _next) => {
        if (!req.role || req.role !== "a") {
            return res.sendStatus(403);
        }
        res.set("Allow", "POST")
        res.sendStatus(405);
    });

profRouter.get("/:id", optionalAuthentication,
    async (_req, res, _next) => {
        res.set("Allow", "PUT, DELETE")
        res.sendStatus(405);
    });

profRouter.put("/alle", optionalAuthentication,
    async (_req, res, _next) => {
        res.set("Allow", "")
        res.sendStatus(405);
    });

profRouter.delete("/alle", optionalAuthentication,
    async (_req, res, _next) => {
        res.set("Allow", "")
        res.sendStatus(405);
    });

// Validierung
profRouter.post("/", requiresAuthentication,
    body("name").isString().isLength({ min: 1, max: 100 }),
    body("campusID").isString().isLength({ min: 1, max: 100 })
        .custom(async value => {
            const exists = await Prof.findOne({ campusID: value });
            if (exists) {
                throw new Error("campusID exists");
            }
            return true;
        }),
    body("password").isStrongPassword(),
    body("admin").isBoolean(),
    body("id").not().exists(),

    async (req, res) => {

        if (!req.role || req.role !== "a") {
            return res.sendStatus(403);
        }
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
            return;
        } catch (err: any) {
            if (err.name === "NotFoundError") {
                return res.sendStatus(404);
            }
            return res.sendStatus(400);
        }
    });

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
profRouter.put("/:id", requiresAuthentication,
    param("id").isString(),
    body("id").isString(),
    body("name").isString().isLength({ min: 1, max: 100 }),
    body("campusID").exists().isString().isLength({ min: 1, max: 100 })
        .custom(async (value, { req }) => {
            const exists = await Prof.findOne({ campusID: value });
            if (!exists) {
                return true;
            }
            if (exists.id !== req.params!.id) {
                throw new Error("campusID exists");
            }
            return true;
        }),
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
        if (!req.role || req.role !== "a") {
            return res.sendStatus(403);
        }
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
            res.sendStatus(404);
        }
    });

profRouter.delete("/:id", requiresAuthentication,
    param("id").isString(),

    async (req, res) => {

        if (!req.role || req.role !== "a") {
            return res.sendStatus(403);
        }

        if (req.profId === req.params.id) {
            return res.sendStatus(403);
        }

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
            res.sendStatus(404);
        }
    }
)




