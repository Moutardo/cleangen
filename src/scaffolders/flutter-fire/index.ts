import { Scaffolder } from "../../features/scaffolder/entities/scaffolder";

interface Inputs {
    directory: string,
    entity: string,
}
interface Data {
}

export const entry: Scaffolder<Inputs, Data> = {
    version: "1.0.0",
    name: "flutter fire",
    description: "description",
    options: [
        {
            description: "Directory",
            shotForm: "d",
            logForm: "directory",
            type: "string"
        },
        {
            description: "Entity",
            shotForm: "e",
            logForm: "entity",
            type: "string"
        },
    ],
    action: {
        runner(options) {
            let finalOptions: Inputs = { ...options };
            if (!finalOptions.directory) {
                console.log("directory");
            }

            if (!finalOptions.entity) {
                console.log("entity");
            }

            return { "sds": "dwfwed" }
        }
    }
}