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
      S.divider(),
      S.listItem()
        .id("conversionContent")
        .title("Conversion content")
        .child(
          S.list()
            .title("Conversion content")
            .items([
              S.documentTypeListItem("quiz").title("Skin guidance quizzes"),
              S.documentTypeListItem("leadMagnet").title("Lead magnets"),
              S.documentTypeListItem("problemSolutionPage").title(
                "Problem / solution pages",
              ),
              S.documentTypeListItem("beforeAfterCase").title(
                "Before / after cases",
              ),
            ]),
        ),
    ]);
