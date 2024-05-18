import { TempleterService } from "../../templater/services/templater_service";
import { PathService } from "../../files_entries/services/path_service";
import { sl } from "../../../injection_container";
import { FilesService } from "../../files_entries/services/files_service";
import { PrompterService } from "../../prompter/services/prompter_service";
import { Prompter } from "../../prompter/entities/prompter";
import { WordsService } from "../../words/services/words_service";

export interface ToolsService {
    scaffolderName: string;
    basePath: string;

    buildPath(paths: string[]): string;
    copyFileEntry(src: string, dest: string): void;
    copyDirEntry(src: string, dest: string): void;
    getTemplate(path: string, templateName: string): string;
    getFile(path: string, templateName: string): string;
    buildTemplate(template: string, data: any): Promise<string>;
    saveTemplate(dest: string, fileName: string, template: string): void;
    askQuestion(prompter: Prompter<any>): Promise<any>;
    askMultipleChoiceQuestion(prompter: Prompter<any>): Promise<any>;
    getPlural(word: string): string;
}

export class ToolsServiceImplementation implements ToolsService {
    private pathService: PathService = sl.resolve("PathService");
    private filesService: FilesService = sl.resolve("FilesService");
    private templeterService: TempleterService = sl.resolve("TempleterService");
    private prompterService: PrompterService = sl.resolve("PrompterService");
    private wordsService: WordsService = sl.resolve("WordsService");

    scaffolderName: string;
    basePath: string;

    constructor(scaffolderName: string) {
        this.scaffolderName = scaffolderName;
        this.basePath = this.pathService.buildPath([__dirname, "..", "..", "..", "..", "src", "scaffolders", scaffolderName]);
    }

    buildPath(paths: string[]): string {
        return this.pathService.buildPath(paths);
    }
    copyFileEntry(src: string, dest: string): void {
        return this.filesService.copyFileEntry(src, dest);
    }
    copyDirEntry(src: string, dest: string): void {
        return this.filesService.copyDirEntry(src, dest);
    }
    getTemplate(path: string, templateName: string): string {
        const fullPath = this.pathService.buildPath([this.basePath, path, templateName]);
        if (this.filesService.fileEntryExist(fullPath)) {
            return this.filesService.getFileEntry(fullPath);
        }
        throw Error(`No such file ${fullPath}`);
    }
    getFile(path: string, templateName: string): string {
        const fullPath = this.pathService.buildPath([path, templateName]);
        if (this.filesService.fileEntryExist(fullPath)) {
            return this.filesService.getFileEntry(fullPath);
        }
        throw Error(`No such file ${fullPath}`);
    }
    async buildTemplate(template: string, data: any): Promise<string> {
        return await this.templeterService.buildTemplate(template, data);
    }
    saveTemplate(dest: string, fileName: string, template: string): void {
        const fullDestPath = this.pathService.buildPath([dest]);
        if (!this.filesService.dirEntryExist(fullDestPath)) {
            this.filesService.addDirEntry(fullDestPath);
        }
        const fileFullPath = this.pathService.buildPath([fullDestPath, fileName]);
        return this.filesService.addFileEntry(fileFullPath, template);
    }
    askQuestion(promter: Prompter<any>): Promise<string> {
        return this.prompterService.askQuestion(promter);
    }
    askMultipleChoiceQuestion(promter: Prompter<any>): Promise<string[]> {
        return this.prompterService.askMultipleChoiceQuestion(promter);
    }
    getPlural(word: string): string {
        return this.wordsService.getPlural(word);
    }
}