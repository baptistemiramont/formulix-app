import { z } from "zod";

// Zod validates without compiling its schemas: probing whether it may calls new Function, which the content security policy reports
// Imported before anything else, as a schema reads this setting when it is built
z.config({ jitless: true });
