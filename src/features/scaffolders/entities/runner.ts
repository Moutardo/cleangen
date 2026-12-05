import { Prompter } from "../../prompter/entities/prompter";
import { ToolsService } from "../../tools/services/tools_service";

type ReadFileRunner<D> = {
    subType: "readFile" | "readTemplate",
    src: string,
    name: string,
    toDataKey: keyof D
};

type SaveFileRunner<D> = {
    subType: "save",
    dest: string,
    name: string,
    fromDataKey: keyof D
};

type CopyFileRunner = {
    subType: "copyFile",
    src: string,
    dest: string,
    srcName: string,
    destName: string
};

type CopyDirRunner = {
    subType: "copyDir",
    src: string,
    dest: string,
};

type FileRunner<D> = {
    type: "file",
} & (ReadFileRunner<D> | SaveFileRunner<D> | CopyFileRunner | CopyDirRunner);

type TemplageRunner = {
    type: "template",
    src: string,
    srcName: string,
    dest: string,
    destName: string,
};

type OptionRunner<O> = {
    type: "option",
    prompter: Prompter<keyof O>,
};

type CustomRunnerForData<O, D> = {
    type: "customForData",
    runner(params: { options: O, data: D, tools: ToolsService }): D,
};

type CustomRunnerForOption<O, D> = {
    type: "customForOption",
    runner(params: { options: O, data: D, tools: ToolsService }): O,
};

type Checker<O, D> = {
    type: "checker",
    check(params: { options: O, data: D, tools: ToolsService }): boolean,
    runners: ((params: { options: O, data: D, tools: ToolsService }) => Runner<O, D>[]) | Runner<O, D>[]
};

export type Runner<O, D> = TemplageRunner | FileRunner<D> | OptionRunner<O> | CustomRunnerForData<O, D> | CustomRunnerForOption<O, D> | Checker<O, D>;


const fileRunner = async (runner: FileRunner<any>, { options, data, tools }: { tools: ToolsService, options: any, data: any }) => {
    if (runner.subType == "readTemplate") {
        const src = await tools.buildTemplate(runner.src, { ...options, ...data });
        const name = await tools.buildTemplate(runner.name, { ...options, ...data });
        const fileContent = tools.getTemplate(src, name);
        return { ...data, [runner.toDataKey]: fileContent }
    } else if (runner.subType == "readFile") {
        const src = await tools.buildTemplate(runner.src, { ...options, ...data });
        const name = await tools.buildTemplate(runner.name, { ...options, ...data });
        const fileContent = tools.getFile(src, name);
        return { ...data, [runner.toDataKey]: fileContent }
    } else if (runner.subType == "save") {
        const dest = await tools.buildTemplate(runner.dest, { ...options, ...data });
        const name = await tools.buildTemplate(runner.name, { ...options, ...data });
        tools.saveTemplate(dest, name, data[runner.fromDataKey]);
        return data;
    } else if (runner.subType == "copyFile") {
        const src = await tools.buildTemplate(`${runner.src}/${runner.srcName}`, { ...options, ...data });
        const dest = await tools.buildTemplate(`${runner.dest}/${runner.destName}`, { ...options, ...data });
        tools.copyFileEntry(src, dest);
        return data;
    } else if (runner.subType == "copyDir") {
        const src = await tools.buildTemplate(runner.src, { ...options, ...data });
        const dest = await tools.buildTemplate(runner.dest, { ...options, ...data });
        tools.copyDirEntry(src, dest)
        return data;
    }
    return data;
}
const templateRunner = async (runner: TemplageRunner, { tools, options, data }: { tools: ToolsService, options: any, data: any }) => {
    const src = await tools.buildTemplate(runner.src, { ...options, ...data });
    const srcName = await tools.buildTemplate(runner.srcName, { ...options, ...data });


    const dest = await tools.buildTemplate(runner.dest, { ...options, ...data });
    const destName = await tools.buildTemplate(runner.destName, { ...options, ...data });

    const fileContent = tools.getTemplate(src, srcName);
    const template = await tools.buildTemplate(fileContent, { ...options, ...data });
    tools.saveTemplate(dest, destName, template);
    return data;
}
const optionRunner = async (runner: OptionRunner<any>, { options, tools }: { tools: ToolsService, options: any, data: any }) => {
    let res = {};
    if (runner.prompter.type === "input" && !options[runner.prompter.name]) {
        const name = await tools.askQuestion(runner.prompter);
        res = { [runner.prompter.name]: name };
    } else if (!options[runner.prompter.name]) {
        const name = await tools.askMultipleChoiceQuestion(runner.prompter);
        res = { [runner.prompter.name]: name };
    }
    return { ...options, ...res };
}
const customRunnerForData = (runner: CustomRunnerForData<any, any>, params: { tools: ToolsService, options: any, data: any }) => {
    let data = params.data;
    const res = runner.runner(params);
    return { ...data, ...res };
}
const customRunnerForOption = (runner: CustomRunnerForOption<any, any>, params: { tools: ToolsService, options: any, data: any }) => {
    let options = params.options;
    const res = runner.runner(params);
    return { ...options, ...res };
}

export const runnerFctForOption = async (runner: Runner<any, any>, params: { tools: ToolsService, options: any, data: any }) => {
    if (runner.type === "option") {
        return await optionRunner(runner, params);
    }
    else if (runner.type === "customForOption") {
        return await customRunnerForOption(runner, params);
    }
    return params.options;
}

export const runnerFctForData = async (runner: Runner<any, any>, params: { tools: ToolsService, options: any, data: any }) => {
    if (runner.type === "file") {
        return await fileRunner(runner, params);
    } else if (runner.type === "template") {
        return await templateRunner(runner, params);
    }
    else if (runner.type === "customForData") {
        return await customRunnerForData(runner, params);
    }
    return params.data;
}