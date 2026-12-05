import { Action } from "../../features/scaffolders/entities/action";

type Options = {
    directory: string;
    entity: string;
    primaryKeyType: "string" | "number";
    templates: string[];
    usecases: string[];
    validators: string[];
    dtos: string[];
    routes: string[];
}
type variable = { type: string, optional: boolean, variable: string }
type Data = {
    className: string
    classInstanceName: string
    classNamePlural: string
    classInstanceNamePlural: string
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
                const lowerFirstLetter = (str: string) => {
                    return str.charAt(0).toLowerCase() + str.slice(1);
                }
                const buildClassName = (entity: string) => {
                    return entity.split("_").map(e => capitalizeFirstLetter(e)).join("");
                }
                const buildEntityLiteral = (entity: string) => {
                    return entity.split("_").join(" ");
                }
                const buildEntityPluralLiteral = (entity: string) => {
                    return entity.split("_").map(e => tools.getPlural(e)).join(" ");
                }

                const entityLiteral = buildEntityLiteral(options.entity);
                const entityPluralLiteral = buildEntityPluralLiteral(options.entity);
                const entityPlural = options.entity.split("_").map(e => tools.getPlural(e)).join("_");
                const entityPluralWithDash = options.entity.split("_").map(e => tools.getPlural(e)).join("-");
                const className = buildClassName(options.entity);
                const classInstanceName = lowerFirstLetter(buildClassName(options.entity));
                const classNamePlural = buildClassName(entityPlural);
                const classInstanceNamePlural = lowerFirstLetter(buildClassName(entityPlural));

                return { ...data, entityLiteral, entityPluralLiteral, entityPlural, entityPluralWithDash, className, classInstanceName, classNamePlural, classInstanceNamePlural };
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
            type: "option",
            prompter: {
                name: "primaryKeyType",
                question: "Primary key type :",
                type: "list",
                options: ["string", "number"],
            }
        },
        {
            type: "customForData",
            runner({ data }) {
                const regex = /(\w+)(\?)?:\s*([^;]+);/g;;
                let match;
                const variables = [];

                while ((match = regex.exec(data.entityContent)) !== null) {
                    variables.push({
                        variable: match[1],
                        type: match[3].trim(),
                        primaryType: match[3].split("|")[0].trim(),
                        nullable: match[3].includes("null"),
                        optional: match[2] === '?'
                    });
                }

                variables.sort((a, b) => a.optional === b.optional ? 0 : a.optional ? 1 : -1);

                return { ...data, variables };
            }
        },
        {
            type: "option",
            prompter: {
                name: "templates",
                question: "Select file types :",
                type: "checkbox",
                options: ["model", "add_dto", "repository", "repository implementation", "data source", "usecases", "container", "validators", "routes"],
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
                    src: "templates/feat",
                    srcName: "model.hbs",
                    dest: "{{directory}}/data/models",
                    destName: "{{entity}}_model.ts"
                }
            ]
        },
        {
            type: "checker",
            check({ options, tools }) {
                let canRun = false;
                if (options.templates.includes("add_dto")) canRun = true;
                return canRun;
            },
            runners({ tools }) {
                return [
                    {
                        type: "template",
                        src: "templates/dto",
                        srcName: "add_dto.hbs",
                        dest: tools.buildPath(["..", "dtos"]),
                        destName: "add_{{entity}}_dto.ts"
                    }
                ]
            }
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("repository")) canRun = true;
                return canRun;
            },
            runners({ options }) {
                let src = "templates/feat";
                switch (options.primaryKeyType) {
                    case "string":
                        src += "/string_id";
                        break;
                    case "number":
                        src += "/number_id";
                        break;
                }
                return [
                    {
                        type: "template",
                        src,
                        srcName: "repository.hbs",
                        dest: "{{directory}}/domain/repositories",
                        destName: "{{entityPlural}}_repository.ts"
                    }
                ]
            }
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("repository implementation")) canRun = true;
                return canRun;
            },
            runners({ options }) {
                let src = "templates/feat";
                switch (options.primaryKeyType) {
                    case "string":
                        src += "/string_id";
                        break;
                    case "number":
                        src += "/number_id";
                        break;
                }
                return [
                    {
                        type: "template",
                        src,
                        srcName: "repository_implementation.hbs",
                        dest: "{{directory}}/data/repositories",
                        destName: "{{entityPlural}}_repository_implementation.ts"
                    }
                ]
            }
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("data source")) canRun = true;
                return canRun;
            },
            runners({ options }) {
                let src = "templates/feat";
                switch (options.primaryKeyType) {
                    case "string":
                        src += "/string_id";
                        break;
                    case "number":
                        src += "/number_id";
                        break;
                }
                return [
                    {
                        type: "template",
                        src,
                        srcName: "data_source.hbs",
                        dest: "{{directory}}/data/data_sources",
                        destName: "{{entityPlural}}_data_source.ts"
                    }
                ]
            }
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
                        options: ["gets", "searchs", "search", "get", "adds", "add", "update", "delete"],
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
                            src: "templates/feat/usecases",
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
                        if (options.usecases.includes("searchs")) canRun = true;
                        return canRun;
                    },
                    runners: [
                        {
                            type: "template",
                            src: "templates/feat/usecases",
                            srcName: "searchs.hbs",
                            dest: "{{directory}}/domain/usecases",
                            destName: "search_{{entityPlural}}.ts"
                        }
                    ]
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.usecases.includes("search")) canRun = true;
                        return canRun;
                    },
                    runners: [
                        {
                            type: "template",
                            src: "templates/feat/usecases",
                            srcName: "search.hbs",
                            dest: "{{directory}}/domain/usecases",
                            destName: "search_{{entity}}.ts"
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
                    runners({ options }) {
                        let src = "templates/feat/usecases";
                        switch (options.primaryKeyType) {
                            case "string":
                                src += "/string_id";
                                break;
                            case "number":
                                src += "/number_id";
                                break;
                        }
                        return [
                            {
                                type: "template",
                                src,
                                srcName: "get.hbs",
                                dest: "{{directory}}/domain/usecases",
                                destName: "get_{{entity}}_by_id.ts"
                            }
                        ]
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.usecases.includes("adds")) canRun = true;
                        return canRun;
                    },
                    runners: [
                        {
                            type: "template",
                            src: "templates/feat/usecases",
                            srcName: "adds.hbs",
                            dest: "{{directory}}/domain/usecases",
                            destName: "add_{{entityPlural}}.ts"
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
                            src: "templates/feat/usecases",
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
                    runners({ options }) {
                        let src = "templates/feat/usecases";
                        switch (options.primaryKeyType) {
                            case "string":
                                src += "/string_id";
                                break;
                            case "number":
                                src += "/number_id";
                                break;
                        }
                        return [
                            {
                                type: "template",
                                src,
                                srcName: "update.hbs",
                                dest: "{{directory}}/domain/usecases",
                                destName: "update_{{entity}}_by_id.ts"
                            }
                        ]
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.usecases.includes("delete")) canRun = true;
                        return canRun;
                    },
                    runners({ options }) {
                        let src = "templates/feat/usecases";
                        switch (options.primaryKeyType) {
                            case "string":
                                src += "/string_id";
                                break;
                            case "number":
                                src += "/number_id";
                                break;
                        }
                        return [
                            {
                                type: "template",
                                src,
                                srcName: "delete.hbs",
                                dest: "{{directory}}/domain/usecases",
                                destName: "delete_{{entity}}_by_id.ts"
                            }
                        ]
                    }
                }
            ]
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("container")) canRun = true;
                return canRun;
            },
            runners: [
                {
                    type: "template",
                    src: "templates/feat",
                    srcName: "injection_container.hbs",
                    dest: "{{directory}}",
                    destName: "{{entityPlural}}_container.ts"
                }
            ]
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("validators")) canRun = true;
                return canRun;
            },
            runners: [
                {
                    type: "option",
                    prompter: {
                        name: "validators",
                        type: "checkbox",
                        options: ["model", "dtos"],
                        question: "Select validators :"
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.validators.includes("model")) canRun = true;
                        return canRun;
                    },
                    runners({ tools }) {
                        return [
                            {
                                type: "template",
                                src: "templates/validators",
                                srcName: "model.hbs",
                                dest: tools.buildPath(["..", "validators", "models"]),
                                destName: "{{entity}}_v.ts"
                            }
                        ]
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.validators.includes("dtos")) canRun = true;
                        return canRun;
                    },
                    runners: [
                        {
                            type: "option",
                            prompter: {
                                name: "dtos",
                                type: "checkbox",
                                options: ["gets", "get", "add", "update", "import"],
                                question: "Select DTOs validators :"
                            }
                        },
                        {
                            type: "checker",
                            check({ options }) {
                                let canRun = false;
                                if (options.dtos.includes("gets")) canRun = true;
                                return canRun;
                            },
                            runners({ tools }) {
                                return [
                                    {
                                        type: "template",
                                        src: "templates/validators/dtos",
                                        srcName: "gets.hbs",
                                        dest: tools.buildPath(["..", "validators", "dtos"]),
                                        destName: "get_{{entityPlural}}_response_v.ts"
                                    }
                                ]
                            }
                        },
                        {
                            type: "checker",
                            check({ options }) {
                                let canRun = false;
                                if (options.dtos.includes("get")) canRun = true;
                                return canRun;
                            },
                            runners({ tools }) {
                                return [
                                    {
                                        type: "template",
                                        src: "templates/validators/dtos",
                                        srcName: "get.hbs",
                                        dest: tools.buildPath(["..", "validators", "dtos"]),
                                        destName: "get_{{entity}}_response_v.ts"
                                    }
                                ]
                            }
                        },
                        {
                            type: "checker",
                            check({ options }) {
                                let canRun = false;
                                if (options.dtos.includes("add")) canRun = true;
                                return canRun;
                            },
                            runners({ tools }) {
                                return [
                                    {
                                        type: "template",
                                        src: "templates/validators/dtos",
                                        srcName: "add.hbs",
                                        dest: tools.buildPath(["..", "validators", "dtos"]),
                                        destName: "add_{{entity}}_body_v.ts"
                                    }
                                ]
                            }
                        },
                        {
                            type: "checker",
                            check({ options }) {
                                let canRun = false;
                                if (options.dtos.includes("update")) canRun = true;
                                return canRun;
                            },
                            runners({ tools }) {
                                return [
                                    {
                                        type: "template",
                                        src: "templates/validators/dtos",
                                        srcName: "update.hbs",
                                        dest: tools.buildPath(["..", "validators", "dtos"]),
                                        destName: "update_{{entity}}_body_v.ts"
                                    }
                                ]
                            }
                        },
                        {
                            type: "checker",
                            check({ options }) {
                                let canRun = false;
                                if (options.dtos.includes("import")) canRun = true;
                                return canRun;
                            },
                            runners({ tools }) {
                                return [
                                    {
                                        type: "template",
                                        src: "templates/validators/dtos",
                                        srcName: "import.hbs",
                                        dest: tools.buildPath(["..", "validators", "dtos"]),
                                        destName: "import_{{entity}}_v.ts"
                                    }
                                ]
                            }
                        }
                    ]
                }
            ]
        },
        {
            type: "checker",
            check({ options }) {
                let canRun = false;
                if (options.templates.includes("routes")) canRun = true;
                return canRun;
            },
            runners: [
                {
                    type: "option",
                    prompter: {
                        name: "routes",
                        type: "checkbox",
                        options: ["index", "gets", "get", "add", "update", "delete", "export", "import"],
                        question: "Select routes :"
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.routes.includes("index")) canRun = true;
                        return canRun;
                    },
                    runners({ tools }) {
                        return [
                            {
                                type: "template",
                                src: "templates/routes",
                                srcName: "index.hbs",
                                dest: tools.buildPath(["..", "routes", "api", "v1", "{{entityPlural}}"]),
                                destName: "index.ts"
                            }
                        ]
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.routes.includes("gets")) canRun = true;
                        return canRun;
                    },
                    runners({ tools }) {
                        return [
                            {
                                type: "template",
                                src: "templates/routes",
                                srcName: "gets.hbs",
                                dest: tools.buildPath(["..", "routes", "api", "v1", "{{entityPlural}}"]),
                                destName: "get_{{entityPlural}}.ts"
                            }
                        ]
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.routes.includes("get")) canRun = true;
                        return canRun;
                    },
                    runners({ tools, options }) {
                        let src = "templates/routes";
                        switch (options.primaryKeyType) {
                            case "string":
                                src += "/string_id";
                                break;
                            case "number":
                                src += "/number_id";
                                break;
                        }
                        return [
                            {
                                type: "template",
                                src,
                                srcName: "get.hbs",
                                dest: tools.buildPath(["..", "routes", "api", "v1", "{{entityPlural}}"]),
                                destName: "get_{{entity}}.ts"
                            }
                        ]
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.routes.includes("add")) canRun = true;
                        return canRun;
                    },
                    runners({ tools }) {
                        return [
                            {
                                type: "template",
                                src: "templates/routes",
                                srcName: "add.hbs",
                                dest: tools.buildPath(["..", "routes", "api", "v1", "{{entityPlural}}"]),
                                destName: "add_{{entity}}.ts"
                            }
                        ]
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.routes.includes("update")) canRun = true;
                        return canRun;
                    },
                    runners({ tools, options }) {
                        let src = "templates/routes";
                        switch (options.primaryKeyType) {
                            case "string":
                                src += "/string_id";
                                break;
                            case "number":
                                src += "/number_id";
                                break;
                        }
                        return [
                            {
                                type: "template",
                                src,
                                srcName: "update.hbs",
                                dest: tools.buildPath(["..", "routes", "api", "v1", "{{entityPlural}}"]),
                                destName: "update_{{entity}}.ts"
                            }
                        ]
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.routes.includes("delete")) canRun = true;
                        return canRun;
                    },
                    runners({ tools, options }) {
                        let src = "templates/routes";
                        switch (options.primaryKeyType) {
                            case "string":
                                src += "/string_id";
                                break;
                            case "number":
                                src += "/number_id";
                                break;
                        }
                        return [
                            {
                                type: "template",
                                src,
                                srcName: "delete.hbs",
                                dest: tools.buildPath(["..", "routes", "api", "v1", "{{entityPlural}}"]),
                                destName: "delete_{{entity}}.ts"
                            }
                        ]
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.routes.includes("export")) canRun = true;
                        return canRun;
                    },
                    runners({ tools }) {
                        return [
                            {
                                type: "template",
                                src: "templates/routes",
                                srcName: "export.hbs",
                                dest: tools.buildPath(["..", "routes", "api", "v1", "{{entityPlural}}"]),
                                destName: "export_{{entityPlural}}.ts"
                            }
                        ]
                    }
                },
                {
                    type: "checker",
                    check({ options }) {
                        let canRun = false;
                        if (options.routes.includes("import")) canRun = true;
                        return canRun;
                    },
                    runners({ tools }) {
                        return [
                            {
                                type: "template",
                                src: "templates/routes",
                                srcName: "import.hbs",
                                dest: tools.buildPath(["..", "routes", "api", "v1", "{{entityPlural}}"]),
                                destName: "import_{{entityPlural}}.ts"
                            }
                        ]
                    }
                }
            ]
        }
    ]
};