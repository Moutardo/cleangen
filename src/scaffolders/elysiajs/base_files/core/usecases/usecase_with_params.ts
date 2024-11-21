import { ApiResponse, ResultFuture } from "../utils/typedef";
import { SimpleUsecaseWithParams } from "./simple_usecase_with_params";

export interface UsecaseWithParams<Type, Params> extends SimpleUsecaseWithParams<ApiResponse<Type>, Params> {
    call(params: Params): ResultFuture<ApiResponse<Type>>;
}