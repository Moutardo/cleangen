import { Action } from "../../features/scaffolders/entities/action";

type Data = {
    src: string
    dest: string
}

export const init: Action<null, Data> = {
    command: "init",
    description: "Init flutter-fire core",
    options: [
    ],
    runners: [
        {
            type: "customForData",
            runner({ data, options, tools }) {

                const src = tools.buildPath([tools.basePath, "base_files", "core"]);
                const dest = tools.buildPath(["core"]);

                return { ...data, src, dest };
            }
        },
        {
            type: "file",
            subType: "copyDir",
            src: "{{src}}",
            dest: "{{dest}}",
        },
    ],
};