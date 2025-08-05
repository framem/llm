import {createResource} from "./resources.js";

const d = await createResource({content: "my favorite color is yellow"});

console.log(d)