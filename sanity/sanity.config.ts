import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { sealApprovalAction } from "./actions/sealApproval";
import { isManagedApprovalType } from "./approval/fingerprint";
import { schemaTypes } from "./schemaTypes";
import { structure } from "./structure";

const singletonTypes = new Set(["siteSettings"]);

export default defineConfig({
  name: "default",
  title: "Natalya Milner",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? "your-project-id",
  dataset: process.env.SANITY_STUDIO_DATASET ?? "production",
  plugins: [structureTool({ structure })],
  schema: { types: schemaTypes },
  document: {
    actions: (previousActions, context) => {
      const existingActions = singletonTypes.has(context.schemaType)
        ? previousActions.filter(({ action }) =>
            action
              ? ["publish", "discardChanges", "restore"].includes(action)
              : false,
          )
        : previousActions;

      return isManagedApprovalType(context.schemaType)
        ? [...existingActions, sealApprovalAction]
        : existingActions;
    },
  },
});
