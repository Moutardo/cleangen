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
            name: "{{entity}}.dart",
        },
        {
            type: "customForData",
            runner({ data }) {
                const regex = /final\s+(\w+)(\s*\?)?\s+(\w+)\s*;/g;
                let variables: variable[] = [];

                let match;
                while ((match = regex.exec(data.entityContent)) !== null) {
                    variables.push({ type: match[1], optional: match[2] ? true : false, variable: match[3] })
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
                options: ["model", "repository", "repository implementation", "data source", "usecases", "bloc", "tests"],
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
                    destName: "{{entity}}_model.dart"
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
                    destName: "{{entityPlural}}_repository.dart"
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
                    destName: "{{entityPlural}}_repository_implementation.dart"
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
                    destName: "{{entityPlural}}_remote_data_source.dart"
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
                            destName: "get_{{entityPlural}}.dart"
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
                            destName: "get_{{entity}}_by_id.dart"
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
                            destName: "add_{{entity}}.dart"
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
                            destName: "update_{{entity}}_by_id.dart"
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
                            destName: "delete_{{entity}}_by_id.dart"
                        }
                    ]
                }
            ]
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("bloc")) canRun = true;
                return canRun;
            },
            runners: [
                {
                    type: "template",
                    src: "templates/bloc",
                    srcName: "bloc.hbs",
                    dest: "{{directory}}/presentation/bloc",
                    destName: "{{entityPlural}}_bloc.dart"
                },
                {
                    type: "template",
                    src: "templates/bloc",
                    srcName: "event.hbs",
                    dest: "{{directory}}/presentation/bloc",
                    destName: "{{entityPlural}}_event.dart"
                },
                {
                    type: "template",
                    src: "templates/bloc",
                    srcName: "state.hbs",
                    dest: "{{directory}}/presentation/bloc",
                    destName: "{{entityPlural}}_state.dart"
                }
            ]
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("tests")) canRun = true;
                return canRun;
            },
            runners: [
                {
                    type: "template",
                    src: "templates/tests",
                    srcName: "bloc.hbs",
                    dest: "../../test/features/{{directory}}/presentation/bloc",
                    destName: "{{entityPlural}}_bloc_test.dart"
                },
                {
                    type: "template",
                    src: "templates/tests/usecases",
                    srcName: "repository.mock.hbs",
                    dest: "../../test/features/{{directory}}/domain/usecases",
                    destName: "{{entityPlural}}_repository.mock.dart"
                },
                {
                    type: "template",
                    src: "templates/tests/usecases",
                    srcName: "add.hbs",
                    dest: "../../test/features/{{directory}}/domain/usecases",
                    destName: "add_{{entity}}_test.dart"
                },
                {
                    type: "template",
                    src: "templates/tests/usecases",
                    srcName: "delete.hbs",
                    dest: "../../test/features/{{directory}}/domain/usecases",
                    destName: "delete_{{entity}}_test.dart"
                },
                {
                    type: "template",
                    src: "templates/tests/usecases",
                    srcName: "gets.hbs",
                    dest: "../../test/features/{{directory}}/domain/usecases",
                    destName: "get_{{entityPlural}}_test.dart"
                },
                {
                    type: "template",
                    src: "templates/tests/usecases",
                    srcName: "update.hbs",
                    dest: "../../test/features/{{directory}}/domain/usecases",
                    destName: "update_{{entity}}_test.dart"
                },
                {
                    type: "template",
                    src: "templates/tests",
                    srcName: "model.hbs",
                    dest: "../../test/features/{{directory}}/data/models",
                    destName: "{{entity}}_model_test.dart"
                },
                {
                    type: "template",
                    src: "templates/tests",
                    srcName: "repository_implementation.hbs",
                    dest: "../../test/features/{{directory}}/data/repositories",
                    destName: "{{entityPlural}}_repository_implementation_test.dart"
                },
                {
                    type: "template",
                    src: "templates/tests",
                    srcName: "remote_data_source_implementation.hbs",
                    dest: "../../test/features/{{directory}}/data/data_sources",
                    destName: "{{entityPlural}}_remote_data_source_implementation_test.dart"
                },
            ]
        },
    ],
};