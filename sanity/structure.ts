import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .id("siteSettings")
        .title("Site settings")
        .child(
          S.document().schemaType("siteSettings").documentId("siteSettings"),
        ),
      S.divider(),
      S.documentTypeListItem("service").title("Services"),
      S.documentTypeListItem("productEnrichment").title("Product enrichments"),
      S.documentTypeListItem("fromNatalyaBlock").title("From Natalya blocks"),
      S.documentTypeListItem("certificate").title("Certificates / trust shelf"),
      S.documentTypeListItem("legalPage").title("Legal pages"),
    ]);
