import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, OnInit, Output, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AlertComponent } from '../../alert/alert.component';
import { DEPLOYMENT_DEFINITION_OVERLAY } from '../../json-schema/overlays/deployment-definition.ui';
import { SchemaFormGroup } from '../../json-schema/schema-form-group';
import { SchemaFormComponent } from '../../json-schema/schema-form.component';
import { SchemaRegistryService } from '../../json-schema/schema-registry.service';
import { chooseSchema, documentValidates, SchemaChoice } from '../../json-schema/schema-version';

/**
 * The provider's deploymentDefinition editor, generated from the published `deployment-definition`
 * schema. A new deployment type or field in a new schema version needs no change here; presentation
 * hints live in {@link DEPLOYMENT_DEFINITION_OVERLAY}.
 *
 * An existing package is edited in the current version when its value is valid there, and in the
 * version it was written with otherwise (see {@link chooseSchema}). Read the version to stamp from
 * `form.schemaUrl`.
 *
 * The package describes WHAT is deployed, never WHERE or under WHICH NAME: the release identity
 * (deploymentName, namespace) is chosen per deployment and lives on the InstalledSoftware.
 */
@Component({
  selector: 'app-package-deployment',
  templateUrl: './package-deployment.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AlertComponent, JsonPipe, TranslatePipe, SchemaFormComponent],
})
export class PackageDeploymentComponent implements OnInit, OnDestroy {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly registry = inject(SchemaRegistryService);

  /** Existing deploymentDefinition value to edit (`{type, version, properties}`). */
  @Input() initialValue?: unknown;

  /** The `@schemaLocation` the existing value was stored with. */
  @Input() schemaLocation?: string;

  /** The stored value as a JSON document: what the schema validates and the form starts from. */
  get document(): Record<string, unknown> | undefined {
    return this.initialValue as Record<string, unknown> | undefined;
  }

  /** Emits the form once the schema is loaded. Read the document with `form.schemaValue()` and the
   * schema it follows with `form.schemaUrl`. */
  @Output() formReady = new EventEmitter<SchemaFormGroup>();

  /** Emits when the stored definition cannot be edited here and has to be kept as it is. */
  @Output() readOnly = new EventEmitter<SchemaChoice>();

  readonly overlay = DEPLOYMENT_DEFINITION_OVERLAY;
  /** Set once the version to edit in is known. */
  schemaUrl?: string;
  choice?: SchemaChoice;
  form?: SchemaFormGroup;
  private subscription?: Subscription;
  private formChanges?: Subscription;

  ngOnInit(): void {
    const currentUrl = environment.DEPLOYMENT_SCHEMA_LOCATION;
    this.subscription = chooseSchema(this.registry, currentUrl, this.schemaLocation, loaded => documentValidates(loaded, this.document))
      .subscribe({
        next: choice => {
          this.choice = choice;
          if (choice.readOnlyReason) {
            this.readOnly.emit(choice);
          } else {
            this.schemaUrl = choice.url;
          }
          this.cdr.markForCheck();
        },
        // The current schema could not be fetched: let the form show the error and its retry.
        error: () => {
          this.schemaUrl = currentUrl;
          this.cdr.markForCheck();
        },
      });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.formChanges?.unsubscribe();
  }

  /** Editing in a version older than the current one. */
  get olderVersion(): boolean {
    return !!this.choice && !this.choice.readOnlyReason && this.choice.url !== environment.DEPLOYMENT_SCHEMA_LOCATION;
  }

  onFormReady(form: SchemaFormGroup): void {
    this.form = form;
    this.formChanges?.unsubscribe();
    // The shadowed keys shown below the form follow what is typed in it
    this.formChanges = form.valueChanges.subscribe(() => this.cdr.markForCheck());
    this.formReady.emit(form);
  }

  /** Keys written in both Helm value channels: a default that is also enforced never takes effect. */
  get shadowedKeys(): string[] {
    return this.form?.get('properties')?.errors?.['shadowedKeys'] ?? [];
  }
}
