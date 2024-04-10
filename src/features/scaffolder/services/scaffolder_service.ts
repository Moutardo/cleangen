import { Command } from "commander";
import { Scaffolder } from "../entities/scaffolder";
import { sl } from "../../../injection_container";
import { PathService } from "../../files_entries/services/path_service";
import { FilesService } from "../../files_entries/services/files_service";

interface ScaffolderWithCommand extends Scaffolder<any, any> {
    command: string
}

interface ScaffolderCommandInfo {
    path: string,
    command: string
}

export interface ScaffolderService {
    loadScaffolderWithCommand(scaffolderCommandInfo: ScaffolderCommandInfo): Promise<ScaffolderWithCommand>;
    loadScaffolders(): Promise<ScaffolderWithCommand[]>;
}

export class ScaffolderServiceImplementation implements ScaffolderService {
    async loadScaffolderWithCommand(scaffolderCommandInfo: ScaffolderCommandInfo): Promise<ScaffolderWithCommand> {
        const { entry } = await import(scaffolderCommandInfo.path);
        return { ...entry, command: scaffolderCommandInfo.command };
    }
    async loadScaffolders(): Promise<ScaffolderWithCommand[]> {
        const pathService: PathService = sl.resolve("PathService");
        const filesService: FilesService = sl.resolve("FilesService");

        const scaffoldersBasePath: string = pathService.buildPath([__dirname, "..", "..", "..", "scaffolders"]);
        const scaffoldersNames: string[] = (filesService.getDirsEntries(scaffoldersBasePath));

        const scaffoldersCommandInfo = scaffoldersNames.map(commandName => {
            return { path: `${scaffoldersBasePath}/${commandName}`, command: commandName } as ScaffolderCommandInfo;
        });

        return await Promise.all(scaffoldersCommandInfo.map(async scaffolderCommandInfo => await this.loadScaffolderWithCommand(scaffolderCommandInfo)));
    }
}