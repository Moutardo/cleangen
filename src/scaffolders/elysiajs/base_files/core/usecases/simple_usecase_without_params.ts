import { ResultFuture } from "../utils/typedef";

export interface SimpleUsecaseWithoutParams<Type> {
    call(): ResultFuture<Type>;
}