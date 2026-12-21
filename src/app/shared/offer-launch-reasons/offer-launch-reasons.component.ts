import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LaunchErrorGroup } from 'src/app/models/offering-launch-validation';
import { OfferLifecycleService } from 'src/app/services/offer-lifecycle.service';
import { ButtonComponent } from 'src/app/shared/button/button.component';
import { IconComponent } from 'src/app/shared/icon/icon.component';
import { ModalComponent } from 'src/app/shared/modal/modal.component';

/** "Why can't I publish?": what the launch validation of the proxy still misses in a draft offer, grouped by where the seller
 * fixes it. Asked again every time it opens, and on demand with the refresh button once something was fixed. */
@Component({
  selector: 'app-offer-launch-reasons',
  imports: [TranslatePipe, ButtonComponent, IconComponent, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './offer-launch-reasons.component.html'
})
export class OfferLaunchReasonsComponent implements OnChanges {
  private lifecycle = inject(OfferLifecycleService);
  private cdr = inject(ChangeDetectorRef);

  @Input() visible = false;
  @Input() offerId?: string;
  @Output() closed = new EventEmitter<void>();
  /** The check found nothing left to fix: the offer can be published now. */
  @Output() allowed = new EventEmitter<void>();

  loading = false;
  groups: LaunchErrorGroup[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible'] && this.visible) void this.refresh();
  }

  async refresh(): Promise<void> {
    const id = this.offerId;
    if (!id || this.loading) return;
    this.loading = true;
    this.cdr.markForCheck();
    const groups = await this.lifecycle.launchErrorGroups(id);
    // Another offer may have taken over while the proxy was answering
    if (this.offerId !== id) return;
    this.groups = groups;
    this.loading = false;
    this.cdr.markForCheck();
    if (groups.length === 0) {
      this.allowed.emit();
      this.closed.emit();
    }
  }
}
