import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { lastValueFrom } from 'rxjs';
import { AccountServiceService } from 'src/app/services/account-service.service';
import { LocalStorageService } from 'src/app/services/local-storage.service';
import { ButtonComponent } from 'src/app/shared/button/button.component';
import { ContentCardComponent } from 'src/app/shared/content-card/content-card.component';
import { IconComponent } from 'src/app/shared/icon/icon.component';
import { ModalComponent } from 'src/app/shared/modal/modal.component';
import { environment } from 'src/environments/environment';
import { ASSESSMENT_CHARACTERISTIC, ParsedAssessment, SOVEREIGNTY_OBJECTIVES, StoredAssessment, parseAssessmentReport } from './sovereignty-assessment';

interface ObjectiveRow {
  code: string;
  label: string;
  score: string | null;
}

/** The sovereignty assessment of the organization: the score, the seal and the score of each objective of the EU Cloud Sovereignty
 * framework, read from the TXT report that the framework's tool generates. It is kept in a characteristic of the organization,
 * and the administrator of the organization chooses whether it shows in its public profile. */
@Component({
  selector: 'sovereignty-info',
  imports: [TranslatePipe, ButtonComponent, ContentCardComponent, IconComponent, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sovereignty-info.component.html'
})
export class SovereigntyInfoComponent implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private accountService = inject(AccountServiceService);
  private localStorage = inject(LocalStorageService);

  objectives: ObjectiveRow[] = SOVEREIGNTY_OBJECTIVES.map(o => ({ ...o, score: null }));
  stored: StoredAssessment | null = null;
  partyId = '';
  isReadOnly = true;
  saving = false;

  showImportModal = false;
  reportFile: File | null = null;
  reportError: string | null = null;
  reportDragOver = false;
  pendingAssessment: ParsedAssessment | null = null;

  get hasAssessment(): boolean {
    return this.stored != null;
  }

  get frameworkUrl(): string {
    return environment.SOVEREIGNTY_FRAMEWORK_URL;
  }

  async ngOnInit() {
    const login = this.localStorage.getValidLoginInfo();
    if (!login || login.logged_as == login.id) return;
    const org = login.organizations.find(element => element.id == login.logged_as);
    if (!org) return;
    this.partyId = org.partyId;
    this.isReadOnly = !(org.roles ?? []).some(role => role.name === environment.ORG_ADMIN_ROLE);
    const info = await this.accountService.getOrgInfo(this.partyId);
    const stored = (info?.partyCharacteristic ?? []).find(item => item.name === ASSESSMENT_CHARACTERISTIC)?.value as StoredAssessment | undefined;
    if (stored?.score) this.apply(stored);
    this.cdr.markForCheck();
  }

  togglePublic() {
    if (!this.stored || this.isReadOnly || this.saving) return;
    const previous = this.stored;
    const updated = { ...previous, public: previous.public === false };
    this.apply(updated);
    this.save(updated).catch(() => { this.apply(previous); this.cdr.markForCheck(); });
  }

  openImport() {
    this.resetImport();
    this.showImportModal = true;
  }

  closeImport() {
    this.showImportModal = false;
    this.resetImport();
  }

  onFileInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) this.readReport(file);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.reportDragOver = false;
    const file = event.dataTransfer?.files?.[0];
    if (file) this.readReport(file);
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.reportDragOver = true;
  }

  removeFile() {
    this.resetImport();
  }

  async importResults() {
    const parsed = this.pendingAssessment;
    if (!parsed || this.saving) return;
    const assessment: StoredAssessment = { ...parsed, public: this.stored?.public ?? true, importedAt: new Date().toISOString() };
    try {
      await this.save(assessment);
      this.apply(assessment);
      this.closeImport();
    } catch {
      this.reportError = 'PROFILE._import_assessment_save_error';
    }
    this.cdr.markForCheck();
  }

  private resetImport() {
    this.reportFile = null;
    this.pendingAssessment = null;
    this.reportError = null;
    this.reportDragOver = false;
  }

  private readReport(file: File) {
    if (!/\.txt$/i.test(file.name)) return this.reject('PROFILE._import_assessment_invalid');
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseAssessmentReport(String(reader.result ?? ''));
      if (!parsed) return this.reject('PROFILE._import_assessment_unrecognized');
      this.reportFile = file;
      this.pendingAssessment = parsed;
      this.reportError = null;
      this.cdr.markForCheck();
    };
    reader.onerror = () => this.reject('PROFILE._import_assessment_read_error');
    reader.readAsText(file);
  }

  private reject(error: string) {
    this.reportFile = null;
    this.pendingAssessment = null;
    this.reportError = error;
    this.cdr.markForCheck();
  }

  private apply(assessment: StoredAssessment) {
    this.stored = assessment;
    this.objectives = this.objectives.map(o => ({ ...o, score: assessment.objectives?.[o.code] ?? null }));
  }

  private async save(assessment: StoredAssessment) {
    this.saving = true;
    this.cdr.markForCheck();
    try {
      // Read again so that the other characteristics of the organization are kept as they are
      const org = await this.accountService.getOrgInfo(this.partyId);
      const characteristics = (org?.partyCharacteristic ?? []).filter(item => item.name !== ASSESSMENT_CHARACTERISTIC);
      characteristics.push({ name: ASSESSMENT_CHARACTERISTIC, value: assessment });
      await lastValueFrom(this.accountService.updateOrgInfo(this.partyId, { partyCharacteristic: characteristics }));
    } finally {
      this.saving = false;
      this.cdr.markForCheck();
    }
  }
}
