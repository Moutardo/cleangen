import { singleton } from "tsyringe";
import Handlebars from "handlebars";

export interface TempleterService {
    buildTemplate(template: string, data: any): Promise<string>;
}

@singleton()
export class TempleterServiceInquirerImplementation implements TempleterService {
    async buildTemplate(template: string, data: any): Promise<string> {
        const res = Handlebars.compile(template);
        return res(data);
    }
}