import { TestBed } from '@angular/core/testing';
import { AbstractControl } from '@angular/forms';
import { provideTranslateService } from '@ngx-translate/core';
import { PackageDeploymentComponent } from './package-deployment';

describe('PackageDeploymentComponent', () => {
  function create(): PackageDeploymentComponent {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const component = TestBed.createComponent(PackageDeploymentComponent).componentInstance;
    component.ngOnInit();
    return component;
  }

  it('starts with no type chosen: no properties, and not valid', () => {
    const component = create();
    (component.form.get('version') as AbstractControl).setValue('1.0');

    expect(component.form.get('type')!.value).toBe('');
    expect(component.propertiesFields).toEqual([]);
    expect(component.form.valid).toBe(false);
  });

  it('asks for the properties of the chosen type', () => {
    const component = create();

    (component.form.get('type') as AbstractControl).setValue('docker');

    expect(component.propertiesForm.contains('image')).toBe(true);
    expect(component.propertiesForm.contains('chart')).toBe(false);
  });
});
