import { IResolvers } from "@graphql-tools/utils";
import { pokemons, pokemon, createPokemon} from "../collections/pokemons";
import { startJourney, login, me } from "../collections/entrenadores";
import { signToken } from "../auth";
import { Entrenador } from "../types";
import { getDB } from "../db/mongo";
import { ObjectId } from "mongodb";





export const resolvers: IResolvers = {
    Query: {
        pokemons: async (_, { page, size }) => {
            return await pokemons(page, size);
        },
        pokemon: async (_, { id }) => {
            return await pokemon(id);
        },
        me: async (_, __, { name }) => {
            if(!name) return null;
            return {
                _id: name._id.toString(),
                ...name
            }
        }
    },
    Mutation: {
        createPokemon: async (_, { name, description, height, weight, types }) => {
            return await createPokemon(name, description, height, weight, types);
        },
        catchPokemon: async (_, { ownedPokemonId }, { userId }) => {
            if(!userId) throw new Error("Debes estar registrado para capturar pokemons");
            return await me(ownedPokemonId);
        },
        startJourney: async (_, { nombre, password }) => {
            const userId = await startJourney(nombre, password);
            return signToken(userId);
        },
        login: async (_, { nombre, password }) => {
            const user = await login(nombre, password);
            if(!user) throw new Error("Invalid credentials");
            return signToken(user._id.toString());
        }
    },
    Trainer: {
        pokemons: async (parent: Entrenador) => {
            const db = getDB();
            const listaDeIdsDeRopa = parent.pokemons;
            if(!listaDeIdsDeRopa) return [];
            const objectIds = listaDeIdsDeRopa.map((id) => new ObjectId(id));
            return db
                .collection("pokemons")
                .find({ _id: { $in: objectIds } })
                .toArray();
        }
    }
}