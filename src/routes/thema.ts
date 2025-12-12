import express from "express";
import { ThemaResource } from "../../src/Resources";
import { createThema, deleteThema, updateThema, getThema, getAlleThemen } from "../services/ThemaService";
import { body, matchedData, param, validationResult } from "express-validator";
import { getGebiet } from "../services/GebietService";
import { optionalAuthentication, requiresAuthentication } from "./authentication";

export const themaRouter = express.Router();
//POST /api/thema
themaRouter.post("/", requiresAuthentication,
    body("id").not().exists(),
    body("titel").isString().isLength({ min: 1, max: 100 }),
    body("beschreibung").isString().isLength({ min: 1, max: 100 }),
    body("literatur").optional().isString().isLength({ max: 100 }),
    body("status").optional().isString().isLength({ max: 100 }),
    body("abschluss").optional().isString().isLength({ max: 100 }),
    body("betreuer").isString(),
    body("gebiet").isString(),

    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400)
                .send({ errors: errors.array() });
            return;
        }
        try {
            const themaData = matchedData(req) as ThemaResource;

            const gebiet = await getGebiet(themaData.gebiet);
            if (!gebiet) {
                res.status(400)
                    .send({ errors: errors.array() });
                return;
            }

            if (req.profId !== gebiet.verwalter && !gebiet.public) {
                return res.sendStatus(403);
            }

            if (gebiet.closed) {
                res.status(400)
                    .send({ errors: errors.array() });
                return;
            }
            const created = await createThema(themaData);
            res.status(201).send(created);
            return;
        } catch (err) {
            res.sendStatus(400);
        }
    });

//GET /api/thema/:id
themaRouter.get("/:id", optionalAuthentication,
    async (req, res) => {
        const id = req.params!.id;

        try {
            const thema = await getThema(id);

            const gebiet = await getGebiet(thema.gebiet);
            if (!gebiet.public){
                if(!req.profId || (req.profId !== gebiet.verwalter && req.profId !== thema.betreuer)){ //öffentlich = jeder , privat: verwalter oder betreuer
                    return res.sendStatus(403);
                }
            }

            res.send(thema);
        } catch (err) {
            res.sendStatus(404);
        }
    })

//PUT /api/thema/:id
themaRouter.put("/:id", requiresAuthentication,
    param("id").isString(),
    body("id").isString(),
    body("titel").isString().isLength({ min: 1, max: 100 }),
    body("beschreibung").isString().isLength({ min: 1, max: 100 }),
    body("literatur").optional().isString().isLength({ max: 100 }),
    body("abschluss").optional().isString().isLength({ max: 100 }),
    body("status").optional().isString().isLength({ max: 100 }),
    body("betreuer").isString(),
    body("gebiet").isString(),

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
            const themaData = matchedData(req) as ThemaResource;
            const exists = await getThema(themaData.id!);
            const gebiet = await getGebiet(exists.gebiet);

            if(req.profId !== exists.betreuer && req.profId !== gebiet.verwalter){
                return res.sendStatus(403);
            }

            if (!gebiet) {
                res.status(400)
                    .send({ errors: errors.array() });
                return;
            }
            if (gebiet.closed) {
                res.status(400)
                    .send({ errors: errors.array() });
                return;
            }
            const updated = await updateThema(themaData);
            res.status(200).send(updated);
        } catch (err) {
            res.sendStatus(400);
        }
    });

//DELETE /api/thema/:id
themaRouter.delete("/:id", requiresAuthentication,
    param("id").isString(),

    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400)
                .send({ errors: errors.array() });
            return;
        }

        try {
            const id = req.params!.id;
            const thema = await getThema(id);
            const gebiet = await getGebiet(thema.gebiet);

            if (req.profId !== thema.betreuer && req.profId !== gebiet.verwalter) {
                return res.sendStatus(403);
            }

            await deleteThema(id);
            res.sendStatus(204);
        } catch (err) {
            res.sendStatus(404);
        }
    })