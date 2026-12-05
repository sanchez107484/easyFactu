import { brandConfig } from '@easyfactura/brand-config';

interface LegalHolderRowsProps {
  holderLabel: string;
  addressLabel: string;
}

function LegalRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="min-w-32 font-medium text-slate-700">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/**
 * Holder identification rows for legal pages. While the holder has no NIF yet,
 * shows the brand's legal status notice instead of placeholder data.
 */
export function LegalHolderRows({ holderLabel, addressLabel }: LegalHolderRowsProps) {
  const { name, legalEntity, nif, address, legalStatusNotice } = brandConfig.app;

  return (
    <>
      <LegalRow label={holderLabel}>{legalEntity}</LegalRow>
      {legalEntity !== name && <LegalRow label="Nombre comercial:">{name}</LegalRow>}
      {nif ? (
        <>
          <LegalRow label="NIF/CIF:">{nif}</LegalRow>
          {address && <LegalRow label={addressLabel}>{address}</LegalRow>}
        </>
      ) : (
        legalStatusNotice && <LegalRow label="Situación:">{legalStatusNotice}</LegalRow>
      )}
    </>
  );
}
