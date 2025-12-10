import {Schema, model, Types } from "mongoose";

export interface IThema{
    titel: string;
    beschreibung: string;
    literatur: string;
    abschluss:  "bsc" | "msc" | "any";
    status: "offen" | "reserviert";
    updatedAt?: Date;
    gebiet: Types.ObjectId;
    betreuer: Types.ObjectId;
}

const ThemaSchema = new Schema<IThema>({
    titel: {type: String, required: true},
    beschreibung: {type: String, required: true},
    literatur: {type: String},
    abschluss: {type: String, enum:["bsc", "msc", "any"], default: "any" },
    status: {type: String, enum:["reserviert", "offen"], default: "offen" },
    gebiet: {type: Schema.Types.ObjectId, ref: "Gebiet", required: true},
    betreuer: {type: Schema.Types.ObjectId, ref: "Prof", required: true}
},  {timestamps: {createdAt: false, updatedAt: true}
});

export const Thema = model<IThema>("Thema", ThemaSchema);