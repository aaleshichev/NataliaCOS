import { defineField } from "sanity";

type ApprovalVersionFieldOptions = {
  flagName: string;
  group: string;
  name: string;
  title: string;
};

export function approvalVersionField({
  flagName,
  group,
  name,
  title,
}: ApprovalVersionFieldOptions) {
  return defineField({
    name,
    title,
    type: "number",
    group,
    description:
      "Enter the exact Current content version covered by this human approval. When contentVersion changes, review the new snapshot before updating this value and enabling the matching approval flag.",
    validation: (rule) =>
      rule
        .integer()
        .positive()
        .custom((value, context) => {
          if (context.document?.[flagName] !== true) return true;

          return typeof value === "number" &&
            Number.isInteger(value) &&
            value > 0 &&
            value === context.document?.contentVersion
            ? true
            : `This approval flag covers only the content version recorded here. Review the current version before approval.`;
        }),
  });
}
