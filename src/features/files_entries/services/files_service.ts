import { existsSync, lstatSync, readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, cpSync } from "fs";
import { singleton } from "tsyringe";

export interface FilesService {
    dirEntryExist(path: string): boolean;
    getDirsEntries(path: string): string[];
    fileEntryExist(path: string): boolean;
    getFilesEntries(path: string): string[];
    getFileEntry(path: string): string;
    addFileEntry(path: string, content: string): void;
    addDirEntry(path: string): string | undefined;
    deleteFileEntry(path: string): void;
    copyFileEntry(src: string, dest: string): void;
    copyDirEntry(src: string, dest: string): void;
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
    getFilesEntries(path: string): string[] {
        const files = readdirSync(path);
        let res: string[] = [];
        for (const file of files) {
            const fullPath = `${path}/${file}`;
            if (this.fileEntryExist(fullPath))
                res.push(this.getFileEntry(fullPath));
        }
        return res;
    }
    getFileEntry(path: string): string {
        return readFileSync(path, "utf8");
    }
    addFileEntry(path: string, content: string): void {
        return writeFileSync(path, content, "utf8");
    }
    addDirEntry(path: string): string | undefined {
        return mkdirSync(path, { recursive: true });
    }
    deleteFileEntry(path: string): void {
        return rmSync(path);
    }
    copyFileEntry(src: string, dest: string): void {
        return copyFileSync(src, dest);
    }
    copyDirEntry(src: string, dest: string): void {
        return cpSync(src, dest, { recursive: true });
    }
}
