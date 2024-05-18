import { Option } from "./option";
import { Runner } from "./runner";

export interface Action<O, D> {
    command: string,
    description: string,
    options?: Option<O>[]
    preRunnersMessage?: string,
    postRunnersMessage?: string,
    runners: Runner<O, D>[]
}