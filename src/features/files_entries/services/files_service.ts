import { FileEntry } from "../entities/file_entry";
import { existsSync, lstatSync, readdirSync, readFileSync, writeFileSync, rmSync } from "fs";
import { singleton } from "tsyringe";

export interface FilesService {
    dirEntryExist(path: string): boolean;
    getDirsEntries(path: string): string[];
    fileEntryExist(path: string): boolean;
    getFilesEntries(path: string): FileEntry[];
    getFileEntry(path: string): FileEntry;
    addFileEntry(fileEntry: FileEntry): void;
    deleteFileEntry(path: string): void;
}

@singleton()
export class FilesServiceFSImplementation implements FilesService {
    dirEntryExist(path: string): boolean {
        return existsSync(path) && lstatSync(path).isDirectory();
    }
    getDirsEntries(path: string): string[] {
        const dirs = readdirSync(path);
        let res: string[] = [];
        for (const dir of dirs) {
            const fullPath = `${path}/${dir}`;
            if (this.dirEntryExist(fullPath))
                res.push(dir);
        }
        return res;
    }
    fileEntryExist(path: string): boolean {
        return existsSync(path) && lstatSync(path).isFile();
    }
    getFilesEntries(path: string): FileEntry[] {
        const files = readdirSync(path);
        let res: FileEntry[] = [];
        for (const file of files) {
            const fullPath = `${path}/${file}`;
            if (this.fileEntryExist(fullPath))
                res.push(this.getFileEntry(fullPath));
        }
        return res;
    }
    getFileEntry(path: string): FileEntry {
        const content = readFileSync(path, "utf8");
        return { path, content } as FileEntry;
    }
    addFileEntry(fileEntry: FileEntry): void {
        return writeFileSync(fileEntry.path, fileEntry.content, "utf8");
    }
    deleteFileEntry(path: string): void {
        return rmSync(path);
    }
}
