import { singleton } from "tsyringe";
import Handlebars from "handlebars";

export interface TempleterService {
    buildTemplate(template: string, data: any): Promise<string>;
}

@singleton()
export class TempleterServiceInquirerImplementation implements TempleterService {
    constructor() {
        this.registerHelpers();
    }

    private registerHelpers() {
        Handlebars.registerHelper('toTypeBoxBase', function (primaryType: string) {
            const mapping: Record<string, string> = {
                'string': 't.String()',
                'number': 't.Number()',
                'boolean': 't.Boolean()',
                'Date': 't.Date()',
                'object': 't.Record(t.String(), t.Any())',
                'any': 't.Any()'
            };
            return mapping[primaryType] || 't.Any()';
        });


        Handlebars.registerHelper('wrapTypeBox', function (baseType, nullable, optional) {
            let result = baseType;

            if (nullable) {
                result = `t.Nullable(${result})`;
            }
            if (optional) {
                result = `t.Optional(${result})`;
            }

            return result;
        });


        Handlebars.registerHelper('wrapTypeBoxForUpdate', function (baseType, nullable, optional) {
            let result = baseType;

            if (nullable) {
                result = `t.Nullable(${result})`;
            }

            result = `t.Optional(${result})`;

            return result;
        });
    }

    async buildTemplate(template: string, data: any): Promise<string> {
        const res = Handlebars.compile(template);
        return res(data);
    }
}