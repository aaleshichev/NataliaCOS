type NatalyaSignatureProps = {
  label: string;
};

export function NatalyaSignature({ label }: NatalyaSignatureProps) {
  return (
    <svg
      aria-label={label}
      className="h-10 w-28 text-brand-turquoise-strong"
      data-placeholder="natalya-signature"
      role="img"
      viewBox="0 0 140 48"
    >
      <title>{label}</title>
      <path
        d="M7 34c12-23 16-23 13 1 15-30 25-32 22-3 7-10 13-14 17-10 3 3-1 11-7 13 12 2 20-2 29-10m-4 9c8-13 15-15 18-9 2 4-2 10-8 11 10 3 22-1 31-12m-2 10c7-8 12-9 17-4"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.25"
      />
      <path
        d="M90 42c15 1 28 0 42-3"
        fill="none"
        opacity="0.55"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}
