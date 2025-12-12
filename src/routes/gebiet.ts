import express from "express";
import { GebietResource } from "../../src/Resources";
import { createGebiet, deleteGebiet, getAlleGebiete, updateGebiet, getGebiet } from "../services/GebietService";
import { getAlleThemen } from "../services/ThemaService";
import { body, matchedData, param, validationResult } from "express-validator";
import { optionalAuthentication, requiresAuthentication } from "./authentication";
import { Gebiet } from "../model/GebietModel";

export const gebietRouter = express.Router();

//GET api/gebiet/alle
gebietRouter.get("/alle", optionalAuthentication,
    async (_req, res) => {
        const gebiete = await getAlleGebiete();
        res.send(gebiete); // Default Status 200
    })


//GET /gebiet/:id/themen
gebietRouter.get("/:id/themen", optionalAuthentication,
    async (req, res) => {
        const id = req.params!.id;

        try {
            const gebiet = await getGebiet(id);

            if (!gebiet.public) {
                if (!req.profId || req.profId !== gebiet.verwalter) {
                    return res.sendStatus(403);
                }
            }

            const themen = await getAlleThemen(id);
            res.send(themen);
        } catch (err) {
            res.sendStatus(404);
        }
    })

//GET /api/gebiet/:id
gebietRouter.get("/:id", optionalAuthentication,
    async (req, res, next) => {
        const id = req.params!.id;
        if (id === "alle") {
            res.set("Allow", "GET")
            res.sendStatus(405);
            return;
        }

        try {
            const gebiet = await getGebiet(id);

            if (!gebiet.public) {
                if (!req.profId || req.profId !== gebiet.verwalter) {
                    return res.sendStatus(403);
                }
            }
            res.send(gebiet);
        } catch (err) {
            res.sendStatus(404);
        }
    });

//POST /api/gebiet
gebietRouter.post("/", requiresAuthentication,
    body("id").not().exists(),
    body("name").isString().isLength({ min: 1, max: 100 }),
    body("verwalter").isString().isLength({ min: 1, max: 100 }),
    body("beschreibung").isString().isLength({ min: 1, max: 100 }),
    body("public").optional().isBoolean(),
    body("closed").optional().isBoolean(),

    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400)
                .send({ errors: errors.array() });
            return;
        }

        const gebietData = matchedData(req) as GebietResource;

        if (gebietData.verwalter !== req.profId) {
            return res.sendStatus(403);
        }

        try {
            const created = await createGebiet(gebietData);
            res.status(201).send(created);
            return;
        } catch (err) {
            res.sendStatus(400);
        }

    });


//PUT /api/gebiet/:id
gebietRouter.put("/:id", requiresAuthentication,
    param("id").isString(),
    body("id").isString(),
    body("name").isString().isLength({ min: 1, max: 100 }),
    body("verwalter").isString().isLength({ min: 1, max: 100 }),
    body("beschreibung").isString().isLength({ min: 1, max: 100 }),
    body("public").optional().isBoolean(),
    body("closed").optional().isBoolean(),

    body("id").custom((value, { req }) => {
        if (value !== req.params!.id) throw new Error("ID falsch");
        return true;
    }),

    param("id").custom((value, { req }) => {
        if (value !== req.body!.id) throw new Error("ID falsch");
        return true;
    }),

    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400)
                .send({ errors: errors.array() });
            return;
        }
        
        const id = req.params.id;
        const gebietData = matchedData(req) as GebietResource;

        try {
            const exists = await getGebiet(id);

            if(exists.verwalter !== req.profId){
                return res.sendStatus(403);
            }

            const updated = await updateGebiet(gebietData);
            res.status(200).send(updated);
        } catch (err) {
            res.sendStatus(404);
        }
    });

//DELETE /api/gebiet/:id
gebietRouter.delete("/:id", requiresAuthentication,
    param("id").isString(),

    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400)
                .send({ errors: errors.array() });
            return;
        }

        const id = req.params!.id;

        try {
            const gebiet = await getGebiet(id);

            if(gebiet.verwalter !== req.profId){
                return res.sendStatus(403);
            }

            await deleteGebiet(id);
            res.sendStatus(204);
        } catch (err) {
            res.sendStatus(404);
        }
    })