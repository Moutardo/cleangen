import { Command, Option } from "commander";
import { sl } from "../injection_container";
import { ScaffolderService } from "../features/scaffolder/services/scaffolder_service";
import { Tools } from "../features/scaffolder/entities/tools";

export async function registerScaffolders(program: Command) {
    const scaffolderService: ScaffolderService = sl.resolve("ScaffolderService");

    const scaffolders = await scaffolderService.loadScaffolders();

    const commands: Command[] = scaffolders.map(scaffolder => {
        const command: Command = new Command(scaffolder.command).description(scaffolder.description);

        const options: Option[] = scaffolder.options.map(option => new Option(`-${option.shotForm}, --${option.logForm as string} ${option.type == "string" ? `<${option.logForm as string}>` : ''}`, option.description));

        options.forEach(option => command.addOption(option));

        command
            .action(async (options) => {
                const tools: Tools = {};
                let data = {};
                if (scaffolder.action.preRunnerMessage) console.log(scaffolder.action.preRunner);

                if (scaffolder.action.preRunner) data = { ...scaffolder.action.preRunner(options, { tools }) };

                data = { ...scaffolder.action.runner(options, { data, tools }) };

                if (scaffolder.action.postRunner) scaffolder.action.postRunner(options, { data, tools });

                if (scaffolder.action.postRunnerMessage) console.log(scaffolder.action.postRunnerMessage);
            });

        return command;
    });

    commands.forEach(command => program.addCommand(command));
}