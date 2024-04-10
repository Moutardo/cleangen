import { resolve } from "path";
import { singleton } from "tsyringe";

export interface PathService {
    buildPath(paths: string[]): string;
}

@singleton()
export class PathServicePathImplementation implements PathService {
    buildPath(paths: string[]): string {
        return resolve(...paths);
    }
}
