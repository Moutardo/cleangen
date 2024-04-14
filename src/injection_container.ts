import "reflect-metadata";
import { container } from "tsyringe";
import { FilesServiceFSImplementation } from "./features/files_entries/services/files_service";
import { PathServicePathImplementation } from "./features/files_entries/services/path_service";
import { PrompterServiceInquirerImplementation } from "./features/prompter/services/prompter_service";
import { TempleterServiceInquirerImplementation } from "./features/templater/services/templater_service";
import { ScaffolderServiceImplementation } from "./features/scaffolders/services/scaffolder_service";
import { WordsServiceImplementation } from "./features/words/services/words_service";

const sl = container;
///DI
// Services
sl.register("FilesService", { useClass: FilesServiceFSImplementation });
sl.register("PathService", { useClass: PathServicePathImplementation });
sl.register("PrompterService", { useClass: PrompterServiceInquirerImplementation });
sl.register("TempleterService", { useClass: TempleterServiceInquirerImplementation });
sl.register("WordsService", { useClass: WordsServiceImplementation });
sl.register("ScaffolderService", { useClass: ScaffolderServiceImplementation });

export { sl }