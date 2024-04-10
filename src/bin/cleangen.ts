#!/usr/bin/env node

import { program } from "commander";
import { registerScaffolders } from "../scaffolders";

program
  .version('1.0.0')
  .description('CLEAN ARCHITECTURE GENERATOR');

registerScaffolders(program).then(() => {
  //// Program parser
  program.parse(process.argv);
});