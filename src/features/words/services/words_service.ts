import { singleton } from "tsyringe";
import { plural } from "pluralize";

export interface WordsService {
    getPlural(word: string): string;
}

@singleton()
export class WordsServiceImplementation implements WordsService {
    getPlural(word: string): string {
        return plural(word);
    }
}