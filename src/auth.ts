import dotenv from 'dotenv';
import jwt from "jsonwebtoken";
import { getDB } from './db/mongo';
import { ObjectId } from 'mongodb';
import { COLLECTION_ENTRENADORES } from './utils';

dotenv.config()


const SUPER_SECRETO = process.env.SECRET;

type TokenPayload = {
    entrenadorId: string;
}

export const signToken = (entrenadorId: string) => jwt.sign({ entrenadorId }, SUPER_SECRETO!, { expiresIn: "1h" });

export const verifyToken = (token: string): TokenPayload | null => {
    try{
        if(!SUPER_SECRETO) throw new Error("SECRET is not defined in environment variables");
        return jwt.verify(token, SUPER_SECRETO) as TokenPayload;
    }catch (err){
        return null;
    }
};

export const getEntrenadorFromToken = async (token: string) => {
    const payload = verifyToken(token);
    if(!payload) return null;
    const db = getDB();
    return await db.collection(COLLECTION_ENTRENADORES).findOne({
        _id: new ObjectId(payload.entrenadorId)
    })
}