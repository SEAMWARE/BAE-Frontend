import { Component, Input, OnInit, ChangeDetectorRef, ElementRef, ViewChild, AfterViewInit, OnDestroy, ChangeDetectionStrategy, inject } from '@angular/core';
import type { AttachmentRefOrValue, ProductOffering, ProductSpecification } from 'src/app/models/tmf/product-catalog';
import type { Organization } from 'src/app/models/tmf/party-catalog';
type Product = ProductOffering;
import { ApiServiceService } from 'src/app/services/product-service.service';
import { AccountServiceService } from 'src/app/services/account-service.service';
import { Router } from '@angular/router';
import { PriceServiceService } from 'src/app/services/price-service.service';
import { environment } from 'src/environments/environment';
import { getShortOfferDescription } from './offer-card-text.util';
import { NgClass, DecimalPipe } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

import { ActivateDirective } from 'src/app/shared/activate/activate.directive';
@Component({
    selector: 'bae-off-card',
    templateUrl: './card.component.html',
    styleUrl: './card.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ActivateDirective, NgClass, DecimalPipe, TranslatePipe]
})
export class CardComponent implements OnInit, OnDestroy, AfterViewInit {
  private cdr = inject(ChangeDetectorRef);
  private api = inject(ApiServiceService);
  private priceService = inject(PriceServiceService);
  private accService = inject(AccountServiceService);
  private router = inject(Router);

  @Input() productOff: Product | undefined;
  @Input() viewMode: 'grid' | 'list' = 'grid';

  categories: ProductOffering['category']  = [];
  images: AttachmentRefOrValue[]  = [];
  prodSpec:ProductSpecification = {};
  complianceLevel = 'NL';
  @ViewChild('descWrapper') descWrapper?: ElementRef<HTMLElement>;
  @ViewChild('descWrapperList') descWrapperList?: ElementRef<HTMLElement>;
  descLineClamp = 2;
  descLineClampList = 2;
  private descResizeObserver?: ResizeObserver;
  orgInfo: Organization | undefined = undefined;

  isCustomPrice = false;
  /** What `formatCheapestPricePlan` answers: the cheapest plan's price, or a `text` telling the card what to show instead. */
  cheapestPrice: { priceType?: string; price?: number; unit?: string; text?: string } | null = null;

  ngOnDestroy(): void {
    this.descResizeObserver?.disconnect();
  }

  private setupDescriptionClamp(): void {
    if (typeof ResizeObserver === 'undefined') return;
    const target = this.descWrapper?.nativeElement ?? this.descWrapperList?.nativeElement;
    if (!target) return;
    const lineHeightPx = 24;
    this.descResizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const h = entry.contentRect.height;
        const lines = Math.max(1, Math.floor(h / lineHeightPx));
        if (this.viewMode === 'grid' && lines !== this.descLineClamp) {
          this.descLineClamp = lines;
          this.cdr.detectChanges();
        } else if (this.viewMode === 'list' && lines !== this.descLineClampList) {
          this.descLineClampList = lines;
          this.cdr.detectChanges();
        }
      }
    });
    this.descResizeObserver.observe(target);
  }

  async ngOnInit() {
    const categories = this.productOff?.category;
    this.categories = categories && categories.length > 5 ? categories.slice(0, 4) : categories;

    const profile = this.productOff?.attachment?.filter(item => item.name === 'Profile Picture') ?? [];
    if(profile.length==0){
      this.images = this.productOff?.attachment?.filter(item => item.attachmentType === 'Picture') ?? [];
    } else {
      this.images = profile;
    }
    this.prodSpec = this.productOff?.productSpecification ?? {};
    this.getOwner();
    if(this.prodSpec.productSpecCharacteristic != undefined) {
      this.complianceLevel = this.api.getComplianceLevel(this.prodSpec);
    }

    this.isCustomPrice = await this.priceService.isCustomOffering(this.productOff)
    this.cheapestPrice = await this.priceService.formatCheapestPricePlan(this.productOff);

    this.cdr.detectChanges();
  }

  isCustom(): boolean {
    return this.isCustomPrice;
  }

  getProductImage() {
    return this.images.length > 0 ? this.images?.at(0)?.url : 'https://placehold.co/600x400/svg';
  }

  hasLongWord(str: string | undefined, threshold = 20) {
    if(str){
      return str.split(/\s+/).some(word => word.length > threshold);
    } else {
      return false
    }
  }

  getShortDescription(): string {
    return getShortOfferDescription(this.productOff?.description);
  }

  ngAfterViewInit() {
    this.setupDescriptionClamp();
  }

  goToProductDetails(productOff:Product| undefined) {
    this.router.navigate(['/search', productOff?.id]);
  }

  getOwner(){
    const parties = this.prodSpec?.relatedParty;
    if(parties)
    for (const item of parties) {
      if(item.role == environment.SELLER_ROLE){
        if(item.id.includes('organization')){
          this.accService.getOrgInfo(item.id).then(org => {
            this.orgInfo=org;
            this.cdr.markForCheck();
          })
        }
      }
    }
  }

}
