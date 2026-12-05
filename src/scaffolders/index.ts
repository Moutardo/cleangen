import { Command, Option } from "commander";
import { sl } from "../injection_container";
import { ScaffolderService } from "../features/scaffolders/services/scaffolder_service";
import { ToolsService, ToolsServiceImplementation } from "../features/tools/services/tools_service";
import { Runner, runnerFctForData, runnerFctForOption } from "../features/scaffolders/entities/runner";

const runnerFcts = async (runner: Runner<any, any>, { options, data, tools }: { options: any, data: any, tools: ToolsService }) => {
    let current_data = data;
    let current_options = options;
    if (runner.type === "checker") {
        if (runner.check({ options: current_options, data: current_data, tools })) {
            if (typeof runner.runners === "function") {
                const runners = runner.runners({ options: current_options, data: current_data, tools });
                for (let runner2 of runners) {
                    const { data, options } = await runnerFcts(runner2, { options: current_options, data: current_data, tools });
                    current_data = data;
                    current_options = options;
                }
            } else {
                for (let runner2 of runner.runners) {
                    const { data, options } = await runnerFcts(runner2, { options: current_options, data: current_data, tools });
                    current_data = data;
                    current_options = options;
                }
            }
        }
    } else if (["option", "customForOption"].includes(runner.type)) {
        current_options = await runnerFctForOption(runner, { options, data, tools });
    } else {
        current_data = await runnerFctForData(runner, { options, data, tools });
    }
    return { data: current_data, options: current_options };
}

export async function registerScaffolders(program: Command) {
    const scaffolderService: ScaffolderService = sl.resolve("ScaffolderService");

    const scaffolders = await scaffolderService.loadScaffolders();

    const commands: Command[] = scaffolders.map(scaffolder => {
        const command: Command = new Command(scaffolder.command).description(scaffolder.description);


        const subCommands: Command[] = scaffolder.actions.map(action => {
            const subCommand = new Command(action.command).description(action.description);

            const options: Option[] = action.options?.map(option => new Option(`-${option.shotForm}, --${option.logForm as string} ${option.type == "string" ? `<${option.logForm as string}>` : ''}`, option.description)) ?? [];

            options.forEach(option => subCommand.addOption(option));

            subCommand
                .action(async (current_options) => {
                    const tools: ToolsService = new ToolsServiceImplementation(scaffolder.command);
                    let current_data = {};
                    if (action.preRunnersMessage) console.log(action.preRunnersMessage);

                    for (let runner of action.runners) {
                        const { data, options } = await runnerFcts(runner, { options: current_options, data: current_data, tools });
                        current_data = data;
                        current_options = options;
                    }

                    if (action.postRunnersMessage) console.log(action.postRunnersMessage);
                });

            return subCommand;
        });

        subCommands.forEach(subCommand => command.addCommand(subCommand));

        return command;
    });

    commands.forEach(command => program.addCommand(command));
}