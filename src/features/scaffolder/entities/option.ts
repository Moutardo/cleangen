export interface Option<T> {
    description: string,
    shotForm: string,
    logForm: keyof T,
    type: "boolean" | "string"
}
