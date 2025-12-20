import { getDB } from "../db/mongo";
import bcrypt from "bcryptjs";
import { COLLECTION_ENTRENADORES } from "../utils";
import { ObjectId } from "mongodb";


export const startJourney = async (nombre: string, password: string) => {
    const db = getDB();
    const toEncriptao = await bcrypt.hash(password, 10);

    const result = await db.collection(COLLECTION_ENTRENADORES).insertOne({
        nombre,
        password: toEncriptao
    });

    return result.insertedId.toString();
};

export const login = async (nombre: string, password: string) => {
    const db = getDB();
    const entrenador = await db.collection(COLLECTION_ENTRENADORES).findOne({nombre});
    if( !entrenador ) throw new Error("Ese nombre de entrenador no existe");

    const laPassEsLaMismaMismita = await bcrypt.compare(password, entrenador.password);
    if(!laPassEsLaMismaMismita) throw new Error("Contraseña incorrecta!");

    return entrenador;
};

export const me = async (id: string) => {
    const db = getDB();
    return await db.collection(COLLECTION_ENTRENADORES).findOne({_id: new ObjectId(id)})
}