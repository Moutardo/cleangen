import { Action } from "./action"

export interface Scaffolder {
    name: string,
    description: string,
    actions: Action<any, any>[]
}