import { defineWebModule } from "@aihot/web/modules";
import { IconDoc } from "../../apps/web/app/components/icons.tsx";
import { L } from "../../apps/web/app/lib/i18n.ts";

export const papersWeb = defineWebModule({
  name: "papers",
  sidebar: {
    sectionKey: "content",
    section: L("内容", "News"),
    items: [{ to: "/papers", label: L("安全论文", "Papers"), icon: IconDoc }],
  },
  tabs: [{ key: "papers", to: "/papers", label: L("论文", "Papers"), icon: IconDoc }],
  tools: [{ to: "/papers", label: L("安全论文库", "Paper library"), icon: <IconDoc size={19} /> }],
});
