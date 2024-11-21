import { ApiResponse, ResultFuture } from "../utils/typedef";
import { SimpleUsecaseWithoutParams } from "./simple_usecase_without_params";

export interface UsecaseWithoutParams<Type> extends SimpleUsecaseWithoutParams<ApiResponse<Type>> {
    call(): ResultFuture<ApiResponse<Type>>;
}