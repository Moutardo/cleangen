import { Action } from "./action"
import { Option } from "./option"

export interface Scaffolder<T, R> {
    version: string
    name: string,
    description: string,
    options: Option<T>[]
    action: Action<T, R>
}