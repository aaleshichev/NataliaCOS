/**
 * Fixed, approved-only loader projection. It contains the exact public and
 * approval-critical fields needed to recompute fingerprints and dereference
 * destinations. It deliberately excludes internal titles, private storage
 * keys, consent references, provider details and arbitrary URLs.
 */
export const APPROVED_QUIZ_QUERY = `*[
  _type == "quiz" &&
  quizKey == $quizKey &&
  !(_id in path("drafts.**"))
][0]{
  _type,
  quizKey,
  title,
  introduction,
  questions[]{
    _type,
    key,
    prompt,
    options[]{
      _type,
      key,
      label,
      scores[]{_type, resultKey, score}
    }
  },
  results[]{
    _type,
    key,
    priority,
    title,
    summary,
    primaryDestination,
    service{_type, _ref},
    leadMagnet{_type, _ref},
    productHandles,
    "serviceTarget": service->{
      _id,
      _type,
      name,
      category,
      slug,
      shortDescription,
      fullDescription,
      videoFacade,
      priceFrom,
      faq,
      relatedCases,
      fromNatalyaBlock,
      lifecycle,
      contentVersion,
      approvedContentVersion,
      approvedContentFingerprint,
      ownerContentApproved,
      ownerApprovalVersion,
      medicalWordingApproved,
      medicalApprovalVersion,
      legalPublicationApproved,
      legalApprovalVersion
    },
    "leadMagnetTarget": leadMagnet->{
      _id,
      _type,
      title,
      description,
      slug,
      coverImage,
      deliveryChannel,
      processingConsentCopy,
      marketingConsentCopy,
      welcomeSequence,
      pdfAsset{filename, mimeType, sha256, sizeBytes},
      lifecycle,
      contentVersion,
      approvedContentVersion,
      approvedContentFingerprint,
      approvedPdfSha256,
      ownerContentApproved,
      ownerApprovalVersion,
      privacyApproved,
      privacyApprovalVersion,
      deliverySetupApproved,
      deliveryApprovalVersion
    }
  },
  disclaimer,
  answerProcessingConsentCopy,
  lifecycle,
  contentVersion,
  approvedContentVersion,
  approvedContentFingerprint,
  ownerApproved,
  ownerApprovalVersion,
  contentApproved,
  contentApprovalVersion,
  privacyApproved,
  privacyApprovalVersion,
  medicalWordingApproved,
  medicalApprovalVersion,
  legalApproved,
  legalApprovalVersion
}`;
