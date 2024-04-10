import { singleton } from "tsyringe";
import inquirer from "inquirer";
import { Prompter } from "../entities/prompter";

export interface PrompterService {
    askQuestion<T>(prompt: Prompter): Promise<T>;
}

@singleton()
export class PrompterServiceInquirerImplementation implements PrompterService {
    async askQuestion<T>(prompt: Prompter): Promise<T> {
        if (prompt.type === "input") {
            const res = await inquirer.prompt([{
                name: prompt.name,
                type: prompt.type,
                message: prompt.question
            }]);
            return <T>res[prompt.name];
        } else {
            const res = await inquirer.prompt([{
                name: prompt.name,
                type: prompt.type,
                message: prompt.question,
                choices: prompt.options
            }]);
            return <T>res[prompt.name];
        }
    }
}