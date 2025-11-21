import merge from "lodash/merge.js";
import { GlobalTypeDef } from "./global.schema.js";
import { BookResolver, BookTypeDef } from "../../model/book.model.js";

export const typeDefs = [GlobalTypeDef, BookTypeDef];

export const resolvers = merge([BookResolver]);
