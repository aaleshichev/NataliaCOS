import { beforeAfterCase } from "./beforeAfterCase";
import { certificate } from "./certificate";
import { fromNatalyaBlock } from "./fromNatalyaBlock";
import { legalPage } from "./legalPage";
import { captionTracks } from "./objects/captionTracks";
import { circularMedia } from "./objects/circularMedia";
import { faqItem } from "./objects/faqItem";
import {
  localizedPortableText,
  localizedSlug,
  localizedString,
  localizedText,
} from "./objects/localized";
import { videoFacade } from "./objects/videoFacade";
import { productEnrichment } from "./productEnrichment";
import { service } from "./service";
import { siteSettings } from "./siteSettings";

export const schemaTypes = [
  localizedString,
  localizedText,
  localizedPortableText,
  localizedSlug,
  captionTracks,
  circularMedia,
  faqItem,
  videoFacade,
  siteSettings,
  beforeAfterCase,
  certificate,
  service,
  productEnrichment,
  fromNatalyaBlock,
  legalPage,
];
