import { ResultFuture } from "../utils/typedef";

export interface SimpleUsecaseWithParams<Type, Params> {
    call(params: Params): ResultFuture<Type>;
}