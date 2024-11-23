import { Action } from "../../features/scaffolders/entities/action";

type Options = {
    directory: string,
    entity: string,
    templates: string[],
    usecases: string[]
}
type variable = { type: string, optional: boolean, variable: string }
type Data = {
    className: string
    classNamePlural: string
    entityPlural: string
    entityContent: string,
    variables: variable[]
}

export const generate: Action<Options, Data> = {
    command: "generate",
    description: "Generate files",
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
    runners: [
        {
            type: "option",
            prompter: { type: "input", question: "Directory name", name: "directory" }
        },
        {
            type: "option",
            prompter: { type: "input", question: "Entity name", name: "entity" }
        },
        {
            type: "customForData",
            runner({ data, options, tools }) {
                const capitalizeFirstLetter = (str: string) => {
                    return str.charAt(0).toUpperCase() + str.slice(1);
                }
                const buildClassName = (entity: string) => {
                    return entity.split("_").map(e => capitalizeFirstLetter(e)).join("");
                }

                const entityPlural = options.entity.split("_").map(e => tools.getPlural(e)).join("_");
                const className = buildClassName(options.entity);
                const classNamePlural = buildClassName(entityPlural);

                return { ...data, entityPlural, className, classNamePlural };
            }
        },
        {
            type: "file",
            subType: "readFile",
            toDataKey: "entityContent",
            src: "{{directory}}/domain/entities",
            name: "{{entity}}.ts",
        },
        {
            type: "customForData",
            runner({ data }) {
                const regex = /(\w+)\??:\s*([\w\[\]]+);/g;
                let match;
                const variables = [];

                while ((match = regex.exec(data.entityContent)) !== null) {
                    variables.push({
                        variable: match[1],
                        type: match[2],
                        optional: data.entityContent.includes(match[1] + '?:')
                    });
                }

                return { ...data, variables };
            }
        },
        {
            type: "option",
            prompter: {
                name: "templates",
                question: "Select file types :",
                type: "checkbox",
                options: ["model", "repository", "repository implementation", "data source", "usecases"],
            }
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("model")) canRun = true;
                return canRun;
            },
            runners: [
                {
                    type: "template",
                    src: "templates",
                    srcName: "model.hbs",
                    dest: "{{directory}}/data/models",
                    destName: "{{entity}}_model.ts"
                }
            ]
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("repository")) canRun = true;
                return canRun;
            },
            runners: [
                {
                    type: "template",
                    src: "templates",
                    srcName: "repository.hbs",
                    dest: "{{directory}}/domain/repositories",
                    destName: "{{entityPlural}}_repository.ts"
                }
            ]
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("repository implementation")) canRun = true;
                return canRun;
            },
            runners: [
                {
                    type: "template",
                    src: "templates",
                    srcName: "repository_implementation.hbs",
                    dest: "{{directory}}/data/repositories",
                    destName: "{{entityPlural}}_repository_implementation.ts"
                }
            ]
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("data source")) canRun = true;
                return canRun;
            },
            runners: [
                {
                    type: "template",
                    src: "templates",
                    srcName: "data_source.hbs",
                    dest: "{{directory}}/data/data_sources",
                    destName: "{{entityPlural}}_data_source.ts"
                }
            ]
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("usecases")) canRun = true;
                return canRun;
            },
            runners: [
                {
                    type: "option",
                    prompter: {
                        name: "usecases",
                        type: "checkbox",
                        options: ["gets", "get", "add", "update", "delete"],
                        question: "Select usecases :"
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.usecases.includes("gets")) canRun = true;
                        return canRun;
                    },
                    runners: [
                        {
                            type: "template",
                            src: "templates/usecases",
                            srcName: "gets.hbs",
                            dest: "{{directory}}/domain/usecases",
                            destName: "get_{{entityPlural}}.ts"
                        }
                    ]
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.usecases.includes("get")) canRun = true;
                        return canRun;
                    },
                    runners: [
                        {
                            type: "template",
                            src: "templates/usecases",
                            srcName: "get.hbs",
                            dest: "{{directory}}/domain/usecases",
                            destName: "get_{{entity}}_by_id.ts"
                        }
                    ]
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.usecases.includes("add")) canRun = true;
                        return canRun;
                    },
                    runners: [
                        {
                            type: "template",
                            src: "templates/usecases",
                            srcName: "add.hbs",
                            dest: "{{directory}}/domain/usecases",
                            destName: "add_{{entity}}.ts"
                        }
                    ]
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.usecases.includes("update")) canRun = true;
                        return canRun;
                    },
                    runners: [
                        {
                            type: "template",
                            src: "templates/usecases",
                            srcName: "update.hbs",
                            dest: "{{directory}}/domain/usecases",
                            destName: "update_{{entity}}_by_id.ts"
                        }
                    ]
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.usecases.includes("delete")) canRun = true;
                        return canRun;
                    },
                    runners: [
                        {
                            type: "template",
                            src: "templates/usecases",
                            srcName: "delete.hbs",
                            dest: "{{directory}}/domain/usecases",
                            destName: "delete_{{entity}}_by_id.ts"
                        }
                    ]
                }
            ]
        },
    ],
};