import { Type } from '@angular/core';
import { CatalogsHeaderVariant } from '../../themes';
import { DomeCatalogsHeroComponent } from '../../themes/dome/components/catalogs-hero/dome-catalogs-hero.component';

/** The component of each catalogs header a theme can name; `default` has none. */
export const CATALOGS_HEADERS: Record<CatalogsHeaderVariant, Type<unknown> | null> = {
  default: null,
  dome: DomeCatalogsHeroComponent
};
