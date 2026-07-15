import { serializeJsonLd } from "@/lib/seo/structured-data";

type JsonLdProps = {
  data: Record<string, unknown>;
  id: string;
};

export function JsonLd({ data, id }: JsonLdProps) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
