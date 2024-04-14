import { singleton } from "tsyringe";
import inquirer from "inquirer";
import { Prompter } from "../entities/prompter";

export interface PrompterService {
    askQuestion(prompt: Prompter<any>): Promise<string>;
    askMultipleChoiceQuestion(prompt: Prompter<any>): Promise<string[]>;
}

@singleton()
export class PrompterServiceInquirerImplementation implements PrompterService {
    async askQuestion(prompt: Prompter<any>): Promise<string> {
        const res = await inquirer.prompt([{
            name: prompt.name,
            type: prompt.type,
            message: prompt.question
        }]);
        return res[prompt.name];
    }
    async askMultipleChoiceQuestion(prompt: Prompter<any>): Promise<string[]> {
        if (prompt.type !== "input") {
            const res = await inquirer.prompt([{
                name: prompt.name,
                type: prompt.type,
                message: prompt.question,
                choices: prompt.options
            }]);
            return res[prompt.name];
        }
        return [];
    }
}