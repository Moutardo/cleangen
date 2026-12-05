import { Scaffolder } from "../../features/scaffolders/entities/scaffolder";
import { generate } from "./generate";
import { init } from "./init";

export const entry: Scaffolder = {
    name: "Elysia js",
    description: "Elysia js clean CLI",
    actions: [
        generate,
        init
    ]
}