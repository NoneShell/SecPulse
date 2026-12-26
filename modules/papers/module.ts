import { defineModule } from "@aihot/contracts/modules";

export const papersModule = defineModule({
  name: "papers",
  pages: [
    { path: "papers", file: "web/routes/papers.tsx" },
    { path: "papers/:id", file: "web/routes/paper.tsx" },
  ],
  apiPaths: [/^\/api\/papers(?:\/|$)/, /^\/feed\/papers\.xml$/],
});
