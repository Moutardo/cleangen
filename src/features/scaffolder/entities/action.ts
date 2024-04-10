import { Tools } from "./tools";

export interface Action<T, R> {
    preRunnerMessage?: string,
    postRunnerMessage?: string,
    preRunner?(options: T, { tools }: { tools?: Tools }): R,
    postRunner?(options: T, { data, tools }: { data?: R, tools?: Tools }): void,
    runner(options: T, { data, tools }: { data?: R, tools?: Tools }): R,
}