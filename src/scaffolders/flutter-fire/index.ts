import { Scaffolder } from "../../features/scaffolders/entities/scaffolder";
import { generate } from "./generate";
import { init } from "./init";

export const entry: Scaffolder = {
    name: "flutter fire",
    description: "Flutter Fire",
    actions: [
        generate,
        init
    ]
}