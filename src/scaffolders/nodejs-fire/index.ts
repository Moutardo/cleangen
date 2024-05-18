import { Scaffolder } from "../../features/scaffolders/entities/scaffolder";
import { generate } from "./generate";
import { init } from "./init";

export const entry: Scaffolder = {
    name: "nodejs fire",
    description: "NodeJs Fire clean CLI",
    actions: [
        generate,
        init
    ]
}