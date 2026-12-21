export interface OfferingLaunchValidation {
  canBeLaunched: boolean;
  errors: string[];
}

export interface LaunchErrorGroup {
  section: string;
  errors: string[];
}

const sectionErrors: Record<string, string[]> = {
  offering: ['missingOffering', 'unsupportedBundle', 'missingOfferingName', 'missingCategory', 'missingProcurementTerms'],
  productSpecification: ['missingProductSpecificationId', 'productSpecificationUnavailable', 'missingProfilePicture'],
  credential: [
    'missingComplianceCredential', 'multipleComplianceCredentials', 'invalidCredentialFormat',
    'missingCertificate', 'invalidCertificate', 'missingSignature', 'invalidSignature', 'unsupportedSignatureAlgorithm',
    'tokenNotYetValid', 'tokenExpired', 'missingCredentialSubject', 'missingIssuer', 'issuerMismatch',
    'missingCertificateOrganizationId', 'missingCredentialType', 'unsupportedCredentialType',
    'missingCredentialProductId', 'productMismatch', 'missingLabelLevel', 'unsupportedLabelLevel'
  ],
  organization: ['missingSellerOrganization', 'sellerOrganizationUnavailable', 'missingOrganizationCountry', 'organizationInitialized']
};

export function groupLaunchErrors(codes: string[]): LaunchErrorGroup[] {
  const remaining = new Set(codes);
  const groups: LaunchErrorGroup[] = [];
  for (const [section, codesInSection] of Object.entries(sectionErrors)) {
    const errors = codesInSection.filter(code => remaining.delete(code));
    if (errors.length) groups.push({ section, errors });
  }

  const validationErrors: string[] = [];
  if (remaining.delete('launchValidationUnavailable')) validationErrors.push('launchValidationUnavailable');
  if (remaining.size) validationErrors.push('unspecifiedLaunchError');
  if (validationErrors.length) groups.push({ section: 'validation', errors: validationErrors });
  return groups;
}
