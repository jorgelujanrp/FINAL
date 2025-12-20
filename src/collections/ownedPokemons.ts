import { ObjectId } from "mongodb";
import { getDB } from "../db/mongo"
import { COLLECTION_POKEMONS, COLLECTION_ENTRENADORES } from "../utils";

export const catchPokemon = async (ownedPokemonId: string, userId: string) => {
    const db = getDB();
    const localUserId = new ObjectId(userId);
    const localOwnedPokemonId = new ObjectId(ownedPokemonId);

    const ownedPokemonToAdd = await db.collection(COLLECTION_POKEMONS).findOne({_id: localOwnedPokemonId});
    if(!ownedPokemonToAdd) throw new Error("OwnedPokemon not found");

    await db.collection(COLLECTION_ENTRENADORES).updateOne(
        { _id: localUserId },
        {
            $addToSet: { clothes: ownedPokemonId }
        }
    );

    const updatedUser = await db.collection(COLLECTION_ENTRENADORES).findOne({_id: localUserId});
    return updatedUser;
}