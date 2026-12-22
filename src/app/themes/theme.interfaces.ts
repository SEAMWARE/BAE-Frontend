import { ThemeTokens } from './theme-tokens';

export interface ThemeAssetConfig {
  logoUrl: string;
  logoDarkUrl?: string;
  faviconUrl?: string;
  jumboBgUrl?: string;
  cardDefaultBgUrl?: string;
  defaultLogoUrl?: string;
  
  // other specific theme assets
}

export interface NavHeaderLink {
  label: string;
  navLinks: NavLink[];
}

export interface NavLink {
  label: string; // Text to be shown, ie. 'About Us', 'Contact'
  id?: string; // dropdown ID, ie: 'browseDropdown'
  environmentName?: string;

  // simple link
  url?: string;   // URL or router link
  isRouterLink?: boolean; // true if routerLink, false if external link

  // Dropdown menu links
  children?: NavLink[];

  icon?: string; // Optional: icon next to the link

  /** Shown only while the user is logged in. */
  requiresLogin?: boolean;
}

export interface ThemeLinkConfig {
  headerLinks?: NavLink[];
  footerLinks?: NavHeaderLink[];
  footerLinksColsNumber?: number;
  marketplaceHomeUrl?: string;

  // Social networks
  linkedin?: string;
  youtube?: string;
  twitter?: string;

  // Add more theme specific links
  privacyPolicy?: string;
  termsOfService?: string;
  contactUs?: string;
  /** Guide to the tailored offering (quotes) process, linked from the quote list. Hidden when unset. */
  tailoredOfferingGuide?: string;
}

export interface ThemeAuthUrlsConfig {
  loginUrl?: string; // loginURL
  registerUrl?: string; // registerURL
  // Other possible URLs..
}

export interface DashboardConfig {
  showFeaturedOfferings?: boolean;
  // Add more sections
}

/** Layouts built into the portal that a theme can pick by name. */
export type CatalogsHeaderVariant = 'default' | 'dome';
export type FooterVariant = 'default' | 'dome';
export type LandingVariant = 'default' | 'dome';

export interface CatalogsCardsConfig {
  fallbackLogoUrl?: string;
}

export interface CatalogsPageConfig {
  header?: CatalogsHeaderVariant;
  cards?: CatalogsCardsConfig;
}

export interface WorkspaceHelpConfig {
  title: string;
  description: string;
  actionLabel: string;
}

export interface WorkspaceInfoMessageConfig {
  title: string;
  description: string;
}

export interface WorkspaceOfferFormConfig {
  categoryHelp?: WorkspaceInfoMessageConfig;
}

export interface WorkspaceConfig {
  sellerOfferingsHelp?: WorkspaceHelpConfig;
  offerForm?: WorkspaceOfferFormConfig;
}

/** Rules a theme puts on the organization form of the profile, for organizations that come from its own onboarding. */
export interface OrganizationProfileRules {
  /** The name and the country can no longer be changed once they have a value. */
  lockNameAndCountryOnceSet?: boolean;
  /** The website is mandatory. */
  requireWebsite?: boolean;
  /** The address is edited with the company details (mandatory, in the country of the organization) instead of as a contact. */
  inlineAddress?: boolean;
  /** At least one email contact is mandatory. */
  requireEmailContact?: boolean;
}

export interface ProfileThemeConfig {
  organization?: OrganizationProfileRules;
}

export interface FooterThemeConfig {
  variant?: FooterVariant;
  /** Logo of the variants that show one. */
  logoUrl?: string;
}

export interface LandingThemeConfig {
  variant?: LandingVariant;
}

export interface ChatbotThemeConfig {
  enabled?: boolean;
}

export interface ProductDetailsThemeConfig {
  /** Invites visitors who are not logged in to join the marketplace. */
  showLoginBanner?: boolean;
}

export interface ThemeMetaTagConfig {
  name?: string;
  property?: string;
  content: string;
}


export interface ThemeConfig {
  schemaVersion?: number;
  id: string; // Name of its folder under `themes/`
  displayName?: string; // Name to be displayed, ej: 'Dome Marketplace', 'Ocean Breeze'
  browserTitle?: string; // Browser tab title
  assets: ThemeAssetConfig;
  links?: ThemeLinkConfig;
  authUrls?: ThemeAuthUrlsConfig;
  tokens?: ThemeTokens;
  /** CSS of the theme, applied over its tokens. */
  stylesheet?: string;
  /** Languages the theme has texts of its own in. */
  i18n?: string[];
  dashboard?: DashboardConfig;
  catalogs?: CatalogsPageConfig;
  workspace?: WorkspaceConfig;
  profile?: ProfileThemeConfig;
  footer?: FooterThemeConfig;
  landing?: LandingThemeConfig;
  chatbot?: ChatbotThemeConfig;
  productDetails?: ProductDetailsThemeConfig;
  metaTags?: ThemeMetaTagConfig[];

  // More theme specific propierties
}
