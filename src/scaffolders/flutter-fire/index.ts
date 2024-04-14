import { Scaffolder } from "../../features/scaffolders/entities/scaffolder";
import { generate } from "./generate";

export const entry: Scaffolder = {
    name: "flutter fire",
    description: "Flutter Fire",
    actions: [
        generate,
    ]
}